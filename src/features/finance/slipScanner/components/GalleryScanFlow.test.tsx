import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { db } from "@/database/db";
import { useBankSelectionStore } from "@/features/finance/slipScanner/store/bankSelectionStore";
import { useSlipOwnerStore } from "@/features/finance/slipScanner/store/slipOwnerStore";
import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";
import type { SlipExtractor } from "@/features/finance/slipScanner/services/slipExtractionProcessor";
import { useLanguageStore } from "@/store/languageStore";
import { useToastStore } from "@/store/toastStore";

import GalleryScanFlow from "./GalleryScanFlow";

const fakeExtractor: SlipExtractor = async ({ assetId }): Promise<SlipCandidate> => ({
  id: assetId,
  assetId,
  source: "qr",
  isDuplicate: false,
  confidence: 90,
  amount: 100,
  merchant: `Coffee Shop ${assetId}`,
  payload: `verified-emvco-payload-${assetId}`,
});

function file(name: string, content: string): File {
  return new File([content], name, { type: "image/jpeg" });
}

beforeEach(async () => {
  useBankSelectionStore.getState().reset();
  useSlipOwnerStore.getState().reset();
  useLanguageStore.setState({ language: "en" });
  useToastStore.setState({ toasts: [] });
  await db.slipScanRuns.clear();
  await db.slipScanCandidates.clear();
  await db.slipScanCache.clear();
  await db.transactions.clear();
  await db.slipImportHistory.clear();
});

describe("GalleryScanFlow", () => {
  it("renders the Scan Gallery button", () => {
    render(<GalleryScanFlow />);
    expect(screen.getByRole("button", { name: "Scan Gallery" })).toBeInTheDocument();
  });

  it("opens the bank selection popup when the button is clicked", async () => {
    const user = userEvent.setup();
    render(<GalleryScanFlow />);

    // Popup is closed initially.
    expect(screen.queryByText("Scan your gallery")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));

    expect(screen.getByText("Scan your gallery")).toBeInTheDocument();
  });

  it("can open the setup popup immediately for shared page entry points", () => {
    render(<GalleryScanFlow automaticScan={false} initialOpen />);

    expect(screen.getByText("Scan your gallery")).toBeInTheDocument();
  });

  it("shows the date-range picker in the scan setup popup, defaulting to blank (whole gallery)", async () => {
    const user = userEvent.setup();
    render(<GalleryScanFlow />);

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));

    await user.click(screen.getByRole("button", { name: "Choose banks or dates" }));
    expect(screen.getByText("Date range (optional)")).toBeInTheDocument();
    expect(screen.getByLabelText("From")).toHaveValue("");
    expect(screen.getByLabelText("To")).toHaveValue("");
  });

  it("scans all photos without overwriting the remembered bank filter", async () => {
    const user = userEvent.setup();
    useBankSelectionStore.getState().setSelectedBankIds(["scb"]);
    render(<GalleryScanFlow />);

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));
    await user.click(screen.getByRole("button", { name: "Choose image folder" }));

    expect(useBankSelectionStore.getState().chosen).toBe(false);
    expect(useBankSelectionStore.getState().selectedBankIds).toEqual([]);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toHaveAttribute("webkitdirectory");
    expect(fileInput).toHaveAttribute("directory");
  });

  it("reports a selected folder that contains no supported images", async () => {
    const user = userEvent.setup();
    render(<GalleryScanFlow />);
    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));
    await user.click(screen.getByRole("button", { name: "Choose image folder" }));

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [new File(["notes"], "notes.txt", { type: "text/plain" })] } });

    expect(useToastStore.getState().toasts.at(-1)?.message).toBe("No supported images were found in the selected folder");
  });

  it("imports every scanned slip straight away, with no preview step", async () => {
    const user = userEvent.setup();
    render(<GalleryScanFlow extractor={fakeExtractor} />);

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));
    await user.click(screen.getByRole("button", { name: "Choose banks or dates" }));
    await user.click(screen.getByRole("button", { name: "Start scan" }));

    // Not on native in jsdom, so confirming banks falls through to the
    // hidden file input instead of auto-enumerating.
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, [file("a.jpg", "gallery-flow-1"), file("b.jpg", "gallery-flow-2")]);

    await waitFor(async () => expect(await db.transactions.count()).toBe(2));
    expect(screen.queryByText("Import preview")).not.toBeInTheDocument();
    const imported = await db.transactions.toArray();
    expect(imported.every((t) => t.title.startsWith("Coffee Shop"))).toBe(true);
    // Imported slips leave the scan store, so the next open does not redo them.
    await waitFor(async () => expect(await db.slipScanCandidates.count()).toBe(0));
  });

  it("imports OCR slips too and skips a slip whose amount could not be read", async () => {
    const user = userEvent.setup();
    const extractor: SlipExtractor = async ({ assetId }) => ({
      id: assetId,
      assetId,
      source: "ocr",
      isDuplicate: false,
      confidence: 90,
      amount: assetId.startsWith("blank") ? undefined : 180,
      merchant: `OCR Cafe ${assetId}`,
    });
    render(<GalleryScanFlow extractor={extractor} />);

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));
    await user.click(screen.getByRole("button", { name: "Choose banks or dates" }));
    await user.click(screen.getByRole("button", { name: "Start scan" }));

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, [file("ocr.jpg", "gallery-flow-ocr"), file("blank.jpg", "gallery-flow-blank")]);

    await waitFor(async () => expect(await db.transactions.count()).toBe(1));
    const [imported] = await db.transactions.toArray();
    expect(imported?.title).toMatch(/OCR Cafe/);
    await waitFor(() =>
      expect(useToastStore.getState().toasts.map((toast) => toast.message)).toContain("Skipped 1 slip(s): no amount could be read"),
    );
    await waitFor(async () => expect(await db.slipScanCandidates.count()).toBe(0));
  });

  it("records a slip that pays the owner as money received, titled with the sender", async () => {
    const user = userEvent.setup();
    const extractor: SlipExtractor = async ({ assetId }) => ({
      id: assetId,
      assetId,
      source: "ocr",
      isDuplicate: false,
      confidence: 90,
      amount: assetId.startsWith("in") ? 500 : 120,
      payer: assetId.startsWith("in") ? "Ms. Sample Sender" : "Mr. Testowner Q",
      merchant: assetId.startsWith("in") ? "Mr. Testowner Example" : `Shop ${assetId}`,
    });
    render(<GalleryScanFlow extractor={extractor} />);

    await user.click(screen.getByRole("button", { name: "Scan Gallery" }));
    await user.click(screen.getByRole("button", { name: "Choose banks or dates" }));
    await user.click(screen.getByRole("button", { name: "Start scan" }));

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, [
      file("out1.jpg", "gallery-flow-out1"),
      file("out2.jpg", "gallery-flow-out2"),
      file("in.jpg", "gallery-flow-in"),
    ]);

    await waitFor(async () => expect(await db.transactions.count()).toBe(3));
    const incoming = (await db.transactions.toArray()).find((tx) => tx.amount === 500);
    expect(incoming).toMatchObject({ type: "income", title: "Ms. Sample Sender" });
  });

  it("imports slips a closed app left behind on the next open", async () => {
    const runId = await db.slipScanRuns.add({
      status: "completed",
      source: "native-media",
      startedAt: "2026-09-15T00:00:00.000Z",
      total: 1,
      done: 1,
      skipped: 0,
      failed: 0,
    });
    const pending: SlipCandidate = {
      id: "pending-ocr",
      assetId: "pending-ocr",
      source: "ocr",
      isDuplicate: false,
      confidence: 90,
      amount: 180,
      merchant: "OCR Cafe pending-ocr",
    };
    await db.slipScanCandidates.add({
      runId,
      assetId: "pending-ocr",
      candidate: pending,
    });

    render(<GalleryScanFlow />);

    await waitFor(async () => expect(await db.transactions.count()).toBe(1));
    expect(screen.queryByText("Import preview")).not.toBeInTheDocument();
    await waitFor(async () => expect(await db.slipScanCandidates.count()).toBe(0));
  });
});
