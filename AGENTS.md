## Project Overview

Build a Progressive Web Application (PWA) that helps users improve their weightlifting exercise technique through real-time camera-based posture analysis.

The application uses the device camera to analyze the user's body position during an exercise and provides immediate, actionable textual feedback to help correct their form.

The product must remain simple, intuitive, lightweight, and focused exclusively on its core functionality.

### Core Concept

The user selects a strength training exercise, activates their camera, and performs the movement.

The application analyzes their posture and displays short, contextual instructions such as:

- "Extend your arms a little more."
- "Keep your back straight."
- "Keep your knees aligned with your feet."
- "Lower yourself more slowly."
- "Your range of motion is too short."

**The primary goal is to provide useful, real-time textual corrections, not to generate workout programs or track fitness performance.**

---

## 1. Core Features

### 1.1 Exercise Selection

- Allow users to select an exercise before starting the analysis.
- Initially support three exercises: squat, push-up, and bench press.
- Each exercise must have its own posture evaluation rules.
- Keep the exercise architecture extensible so new exercises can be added easily.
- Clearly indicate which camera angle is recommended for each exercise.

### 1.2 Camera Integration

- Request camera permissions only when the user starts an analysis.
- Support front and rear cameras where available.
- Allow users to switch between available cameras.
- Display the camera feed in the application interface.
- Handle camera permission denial and unavailable cameras gracefully.
- Prefer local video processing to minimize latency and avoid unnecessary data transmission.
- Stop camera tracks when the analysis session ends or the component unmounts.

### 1.3 Pose Estimation

- Use MediaPipe Pose Landmarker for browser-compatible pose estimation.
- Extract relevant landmarks such as shoulders, elbows, wrists, hips, knees, and ankles.
- Analyze joint angles, body alignment, and movement patterns.
- Evaluate posture continuously while the user performs an exercise.
- Handle partially visible bodies and unreliable landmark detection without generating misleading corrections.
- Use landmark visibility and confidence thresholds before evaluating posture.
- Avoid unnecessary pose inference calculations when video frames have not changed.

### 1.4 Real-Time Textual Feedback

This is the application's main feature.

Display concise and actionable instructions based on the user's current posture.

Examples:

| Detected issue | Feedback |
|---|---|
| Arms not fully extended | Extend your arms a little more. |
| Rounded back | Keep your back straight. |
| Knees collapsing inward | Keep your knees aligned with your feet. |
| Insufficient range of motion | Go a little lower. |
| Movement too fast | Slow down your movement. |
| Incorrect starting position | Adjust your starting position. |

Requirements:

- Display one primary correction at a time.
- Prioritize the most important detected issue.
- Avoid constantly changing messages due to small variations in detection.
- Implement smoothing, confidence thresholds, and cooldown mechanisms to prevent unstable feedback.
- Do not provide corrections when pose detection confidence is insufficient.
- When posture is acceptable, display positive feedback such as "Good form, keep going!"
- Keep messages short, clear, and understandable to beginners.
- Avoid claiming to assess body positions that cannot reliably be inferred from the camera angle.

### 1.5 Analysis Controls

The user must be able to:

- Start an analysis.
- Pause an analysis.
- Resume an analysis.
- Stop an analysis.
- Change the selected exercise.
- Switch camera when supported.

---

## 2. PWA Requirements

The application must be a fully functional Progressive Web Application.

Requirements:

- Installable on Android, iOS (where supported), and desktop browsers.
- Include a valid Web App Manifest.
- Include appropriate application icons.
- Implement a service worker for application asset caching.
- Support standalone display mode.
- Provide an appropriate offline experience.
- Ensure the core interface can load without an internet connection after installation.
- Cache the required pose estimation resources where technically possible.

Camera access requires a secure context (HTTPS or localhost).

The application must remain usable as a regular website even when it is not installed.

---

## 3. User Interface & UX

### Design Principles

- Minimalist and modern interface.
- Mobile-first design.
- Clear visual hierarchy.
- No unnecessary features or visual clutter.
- Prioritize the camera feed and correction message.
- Use readable typography and accessible contrast.
- Make the application easy to use during a workout.
- Keep interactions simple and minimize the number of steps required to start an analysis.

### Main Interface

The application should have a simple flow:

1. Exercise selection.
2. Camera positioning and setup.
3. Live posture analysis.
4. Textual feedback displayed prominently over or near the camera feed.

### Feedback UI

The correction message must be immediately noticeable without obstructing the user's view of their body.

Use clear visual states:

- Neutral: Waiting for the user to position themselves.
- Loading: Initializing the camera or pose detection model.
- Analyzing: Movement is being evaluated.
- Correction: A specific posture issue has been detected.
- Positive: The user's posture currently meets the evaluated criteria.
- Error: Camera or pose detection is unavailable.

Avoid relying exclusively on colors to communicate feedback.

---

## 4. Technical Stack

The project must use the following technologies:

- **TanStack Start** as the full-stack React framework.
- **React** with TypeScript.
- **TanStack Router** for type-safe file-based routing (integrated with TanStack Start).
- **TanStack Query** only when asynchronous server-state management is needed.
- **Tailwind CSS** for styling.
- **shadcn/ui** for reusable UI components when appropriate.
- **MediaPipe Pose Landmarker** for browser-based body landmark detection.
- **WebRTC getUserMedia API** for camera access.
- **Vite PWA Plugin** for PWA capabilities.
- **Zod** for data validation when needed.
- **Vitest** for unit testing.
- **Playwright** for end-to-end testing.

Do not introduce additional libraries without a clear technical justification.

---

## 5. Technical Architecture

### General Guidelines

- Use TanStack Start conventions and file-based routing.
- Keep camera processing and pose estimation entirely on the client side.
- Never send camera frames to the server.
- Keep exercise evaluation logic independent from React components.
- Use TypeScript strictly.
- Avoid unnecessary server functions and database infrastructure.
- Ensure browser-only APIs are never accessed during server-side rendering.
- Handle client-side initialization properly to avoid hydration issues.
- Use dynamic imports when necessary for browser-only dependencies.
- Keep the architecture simple and avoid premature abstraction.

### Suggested Project Structure

Adapt this structure to the conventions of the installed TanStack Start version.

```text
src/
├── routes/
│   ├── __root.tsx
│   └── index.tsx
├── components/
│   ├── CameraView.tsx
│   ├── ExerciseSelector.tsx
│   ├── FeedbackDisplay.tsx
│   ├── AnalysisControls.tsx
│   └── CameraSetup.tsx
├── hooks/
│   ├── useCamera.ts
│   └── usePoseDetection.ts
├── lib/
│   ├── pose/
│   │   ├── poseDetector.ts
│   │   └── landmarks.ts
│   ├── exercises/
│   │   ├── types.ts
│   │   ├── definitions.ts
│   │   ├── squat.ts
│   │   ├── pushUp.ts
│   │   └── benchPress.ts
│   ├── feedback/
│   │   ├── feedbackEngine.ts
│   │   └── feedbackPrioritization.ts
│   └── utils/
│       ├── angleCalculation.ts
│       └── landmarkValidation.ts
├── styles/
│   └── app.css
└── ...

public/
├── manifest.json
└── icons/
```

### Pose Evaluation Architecture

Separate the application into three distinct layers:

1. **Pose Detection:** MediaPipe identifies body landmarks.
2. **Exercise Evaluation:** Exercise-specific rules evaluate angles, alignment, and movement.
3. **Feedback Engine:** Converts detected issues into short textual instructions.

The evaluation engine must receive pose landmarks and return structured evaluation results.

Example conceptual interface:

```typescript
type PostureFeedback = {
  message: string;
  severity: "info" | "warning" | "error";
  priority: number;
};

type ExerciseEvaluation = {
  isReliable: boolean;
  isCorrect: boolean;
  feedback: PostureFeedback[];
};
```

The UI must not contain exercise-specific posture evaluation logic.

---

## 6. Development Guidelines

- Keep the implementation simple and avoid premature abstraction.
- Do not introduce dependencies without a clear technical reason.
- Prefer well-maintained browser-compatible libraries.
- Prioritize performance and low-latency feedback.
- Avoid unnecessary network requests.
- Handle loading states and errors explicitly.
- Write reusable, readable, and maintainable code.
- Ensure the application works on mobile browsers.
- Test camera functionality on real devices.
- Avoid accessing browser APIs during SSR.
- Do not implement features outside the defined scope without explicit approval.

### Performance

- Use requestAnimationFrame or an equivalent frame scheduling strategy for video analysis.
- Avoid running pose inference multiple times on the same frame.
- Keep UI updates independent from the full video processing loop.
- Use Web Workers only if profiling demonstrates a real performance bottleneck.
- Avoid unnecessary React re-renders during pose estimation.

### Privacy

- Process camera footage locally in the browser.
- Do not record or store camera footage.
- Do not transmit camera frames to external APIs.
- Clearly explain why camera permission is required.

---

## 7. Scope Restrictions

The initial version must NOT include:

- AI-generated workout programs.
- Nutrition features.
- Social features.
- User profiles or complex authentication.
- Exercise performance tracking.
- Workout history.
- Audio or voice feedback.
- Automatic video recording or storage.
- Subscription or payment systems.
- Unnecessary backend infrastructure.

The product must focus on doing one thing well: helping users improve their exercise technique through real-time textual feedback.

---

## 8. Safety & Reliability

The application provides technical guidance and is not a substitute for professional coaching or medical advice.

- Do not claim that posture detection is perfectly accurate.
- Never generate corrections based on unreliable landmark detection.
- Account for camera angle and body visibility limitations.
- Do not encourage users to continue through pain.
- Exercise-specific rules must account for legitimate variations in technique and individual anatomy.
- Do not evaluate movements using universal joint-angle thresholds without considering the exercise phase and camera perspective.

---

## 9. Development Priorities

Implement the project in the following order:

1. Initialize the TanStack Start project.
2. Configure Tailwind CSS and the PWA plugin.
3. Build the responsive application interface.
4. Implement camera access and live video display.
5. Integrate MediaPipe Pose Landmarker.
6. Implement landmark validation and joint angle calculations.
7. Implement exercise-specific posture evaluation, starting with squats.
8. Build the real-time textual feedback engine.
9. Add feedback stabilization and confidence handling.
10. Extend support to push-ups and bench press.
11. Optimize mobile performance and offline support.
12. Test with real camera inputs and different body positions.

### Definition of Done

A user can install the PWA, select an exercise, activate their camera, position themselves correctly, perform the exercise, and receive relevant, understandable textual posture corrections in real time.

The application must work without requiring an account or sending camera footage to a backend.