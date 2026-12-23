import { createBrowserRouter } from "react-router";

import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { DrillPage } from "@/pages/DrillPage";
import { InterviewPage } from "@/pages/InterviewPage";
import { LearnPage } from "@/pages/LearnPage";
import { LessonPage } from "@/pages/LessonPage";
import { ListeningPage } from "@/pages/ListeningPage";
import { PlacementPage } from "@/pages/PlacementPage";
import { PracticePage } from "@/pages/PracticePage";
import { ProgressPage } from "@/pages/ProgressPage";
import { ShadowingPage } from "@/pages/ShadowingPage";
import { ShadowPassagePage } from "@/pages/ShadowPassagePage";
import { SoundsPage } from "@/pages/SoundsPage";
import { TodayPage } from "@/pages/TodayPage";
import { UsagePage } from "@/pages/UsagePage";
import { WordReviewPage } from "@/pages/WordReviewPage";
import { WordsPage } from "@/pages/WordsPage";
import { WritingPage } from "@/pages/WritingPage";
import { WritingTaskPage } from "@/pages/WritingTaskPage";

import { ProtectedRoute } from "./ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/shadowing",
    element: (
      <ProtectedRoute>
        <ShadowingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/shadowing/:passageId",
    element: (
      <ProtectedRoute>
        <ShadowPassagePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/listening",
    element: (
      <ProtectedRoute>
        <ListeningPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/writing",
    element: (
      <ProtectedRoute>
        <WritingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/writing/:taskId",
    element: (
      <ProtectedRoute>
        <WritingTaskPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/today",
    element: (
      <ProtectedRoute>
        <TodayPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/learn",
    element: (
      <ProtectedRoute>
        <LearnPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/learn/:lessonId",
    element: (
      <ProtectedRoute>
        <LessonPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/sounds",
    element: (
      <ProtectedRoute>
        <SoundsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/sounds/:drillId",
    element: (
      <ProtectedRoute>
        <DrillPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/words",
    element: (
      <ProtectedRoute>
        <WordsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/words/review",
    element: (
      <ProtectedRoute>
        <WordReviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/placement",
    element: (
      <ProtectedRoute>
        <PlacementPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/progress",
    element: (
      <ProtectedRoute>
        <ProgressPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/practice",
    element: (
      <ProtectedRoute>
        <PracticePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/interview",
    element: (
      <ProtectedRoute>
        <InterviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/usage",
    element: (
      <ProtectedRoute>
        <UsagePage />
      </ProtectedRoute>
    ),
  },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
]);
