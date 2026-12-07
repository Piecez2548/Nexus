import { createBrowserRouter, Navigate } from "react-router-dom";

import { APP_TARGET } from "@/config/appTarget";
import { lazy, Suspense } from "react";

import AccountRouteGate from "./AccountRouteGate";
import {
  Dashboard,
  FinanceDashboard,
  AiAnalytics,
  TransactionsAndFavorites,
  AccountsAndNetWorth,
  Subscriptions,
  CategoriesAndPayees,
  Budget,
  Goals,
  Reports,
  ExecutiveDashboard,
  Todo,
  Habits,
  LifeSchedule,
  Vault,
  Workouts,
  Settings,
  NotFound,
  ProjectHub,
} from "./lazyPages";

import PasswordRecoveryScreen from "@/features/sync/components/PasswordRecoveryScreen";
import AlgoVizRedirect from "./AlgoVizRedirect";
const projectHub = <Suspense fallback={null}><ProjectHub /></Suspense>;
// Nexus Finance opens straight on the finance Dashboard; the hub stays
// reachable at /projects. Signed-out people are sent to sign in by
// AccountRouteGate and come back to /dashboard afterwards.
const rootElement = APP_TARGET === "finance" ? <Navigate to="/dashboard" replace /> : projectHub;
const MainRoute = lazy(() => import("./MainRoute"));
export const appRoutes = [
  { path: "/forgot-password", element: <Suspense fallback={null}><PasswordRecoveryScreen /></Suspense> },
  { id: "algoviz-redirect", path: "/algoviz/*", element: <AlgoVizRedirect /> },
  { element: <AccountRouteGate />, children: [
  { id: "nexus-all-root", path: "/", element: rootElement },
  { id: "nexus-all-index", path: "/index.html", element: rootElement },
  { id: "nexus-all-projects", path: "/projects", element: projectHub },
  { id: "nexus-all-projects-index", path: "/projects/index.html", element: projectHub },
  {
    element: <Suspense fallback={null}><MainRoute /></Suspense>,
    children: [
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "finance",
        element: <FinanceDashboard />,
      },
      {
        path: "ai-analytics",
        element: <AiAnalytics />,
      },
      {
        path: "transactions",
        element: <TransactionsAndFavorites />,
      },
      {
        // Favorites is a tab of the Transactions page; keep old links working.
        path: "favorites",
        element: <Navigate to="/transactions?tab=favorites" replace />,
      },
      {
        path: "budget",
        element: <Budget />,
      },
      {
        path: "goals",
        element: <Goals />,
      },
      {
        path: "accounts",
        element: <AccountsAndNetWorth />,
      },
      {
        // Net Worth is a tab of the Accounts page; keep old links working.
        path: "net-worth",
        element: <Navigate to="/accounts?tab=net-worth" replace />,
      },
      {
        path: "subscriptions",
        element: <Subscriptions />,
      },
      {
        path: "categories",
        element: <CategoriesAndPayees />,
      },
      {
        // Merchants and Recipients are tabs of the Categories page; keep old links working.
        path: "merchants",
        element: <Navigate to="/categories?tab=merchants" replace />,
      },
      {
        path: "recipients",
        element: <Navigate to="/categories?tab=recipients" replace />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
      {
        path: "executive",
        element: <ExecutiveDashboard />,
      },
      {
        path: "todo",
        element: <Todo />,
      },
      {
        path: "habits",
        element: <Habits />,
      },
      {
        path: "schedule",
        element: <LifeSchedule />,
      },
      {
        path: "vault",
        element: <Vault />,
      },
      {
        path: "workouts",
        element: <Workouts />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
  ] },
];

export const router = createBrowserRouter(appRoutes);
