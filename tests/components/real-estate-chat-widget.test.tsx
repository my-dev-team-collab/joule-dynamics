// Reproduction tests for the Phase 10 fix-2 defects (FE-03):
// 1. Cancelling a turn must not re-send the question, and the cancelled
//    question's text must be restored into the input.
// 2. The 30s timeout must not fire once content has started streaming.
//
// Note: waitFor does not advance Vitest's fake timers in this setup, so
// the tests poll with a helper that advances the fake clock instead.
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { act } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import RealEstateChatWidget from "@/components/solutions/RealEstateChatWidget";

// @ts-expect-error test env flag
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const BACKEND = "https://backend.test";
const QUESTION = "What is the current rate for this property?";
// FE-25: the greeting the mocked backend returns with each fresh
// session. The first session gets GREETING_1, later ones GREETING_2,
// so a test can tell a greeting that came from the session response
// apart from any hard coded copy in the widget.
const GREETING_1 = "Hello from the test backend.";
const GREETING_2 = "Hello again from the test backend.";

interface StreamHandle {
  controller: ReadableStreamDefaultController<string>;
}

let streamHandles: StreamHandle[] = [];
let streamCalls = 0;
let sessionCalls = 0;

function installFetch() {
  streamHandles = [];
  streamCalls = 0;
  sessionCalls = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, options?: RequestInit) => {
      if (url.includes("/api/v1/real-estate/session/history")) {
        return { ok: true, json: async () => ({ messages: [] }) } as Response;
      }
      if (url.includes("/api/v1/real-estate/session")) {
        sessionCalls += 1;
        return {
          ok: true,
          json: async () => ({
            session_id: "sess-test",
            greeting: sessionCalls === 1 ? GREETING_1 : GREETING_2,
          }),
        } as Response;
      }
      if (url.includes("/api/v1/real-estate/chat/stream")) {
        streamCalls += 1;
        let controllerRef: ReadableStreamDefaultController<string>;
        const stream = new ReadableStream<string>({
          start(c) {
            controllerRef = c;
          },
        });
        const handle: StreamHandle = {
          get controller() {
            return controllerRef;
          },
        };
        streamHandles.push(handle);
        const signal = options?.signal as AbortSignal | undefined;
        signal?.addEventListener("abort", () => {
          try {
            handle.controller.error(
              new DOMException("The operation was aborted.", "AbortError"),
            );
          } catch {
            // Already closed; the read loop has moved on.
          }
        });
        return { ok: true, body: stream } as unknown as Response;
      }
      return { ok: false, json: async () => ({}) } as Response;
    }),
  );
}

function renderWidget() {
  render(
    <MemoryRouter initialEntries={["/real-estate"]}>
      <RealEstateChatWidget defaultOpen />
    </MemoryRouter>,
  );
}

// Polls until fn stops throwing, advancing the fake clock 10ms per
// poll so promise chains and timers both make progress.
async function waitForSync(fn: () => void, tries = 200): Promise<void> {
  for (let i = 0; i < tries; i++) {
    try {
      fn();
      return;
    } catch {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(10);
      });
    }
  }
  fn();
}

async function advance(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function sendQuestion(): Promise<HTMLTextAreaElement> {
  const textarea = screen.getByPlaceholderText(
    "Ask about rates, spikes...",
  ) as HTMLTextAreaElement;
  fireEvent.change(textarea, { target: { value: QUESTION } });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  await waitForSync(() => {
    expect(
      screen.getByRole("button", { name: "Cancel request" }),
    ).toBeTruthy();
    expect(streamCalls).toBe(1);
  });
  return textarea;
}

describe("Pulse cancel (FE-03)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_BACKEND_URL", BACKEND);
    localStorage.clear();
    installFetch();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("cancel does not re-send the question and restores it into the input", async () => {
    renderWidget();
    const textarea = await sendQuestion();

    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    await waitForSync(() =>
      expect(screen.getByText("Request was cancelled.")).toBeTruthy(),
    );

    // Let any late rejection, timer or effect run.
    await advance(2000);

    expect(streamCalls).toBe(1);
    expect(textarea.value).toBe(QUESTION);
    // Exactly one user bubble for the question. The restored input
    // also matches getByText, so count <p> elements only.
    const userBubbles = screen
      .getAllByText(QUESTION)
      .filter((el) => el.tagName === "P");
    expect(userBubbles).toHaveLength(1);
  });

  it("after a cancel, the unchanged question cannot be sent again until it is edited", async () => {
    renderWidget();
    const textarea = await sendQuestion();

    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    await waitForSync(() =>
      expect(screen.getByText("Request was cancelled.")).toBeTruthy(),
    );
    expect(textarea.value).toBe(QUESTION);

    // The send button that swapped in where Cancel was is disabled
    // while the text is unchanged, so a stray second click cannot
    // re-send it.
    const sendButton = screen.getByRole("button", {
      name: "Send message",
    }) as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);
    fireEvent.click(sendButton);
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });
    await advance(500);
    expect(streamCalls).toBe(1);

    // Typing a new question lifts the guard and sends.
    fireEvent.change(textarea, { target: { value: `${QUESTION} And today?` } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitForSync(() => expect(streamCalls).toBe(2));
  });

  it("cancel after a retry restores the retried question", async () => {
    renderWidget();
    const textarea = await sendQuestion();

    // Force the first turn to fail with a network error so a
    // "Try again" button appears, then retry and cancel that turn.
    streamHandles[0].controller.error(new Error("boom"));
    await waitForSync(() =>
      expect(screen.getByText("Try again")).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitForSync(() => {
      expect(streamCalls).toBe(2);
      expect(
        screen.getByRole("button", { name: "Cancel request" }),
      ).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    await waitForSync(() =>
      expect(screen.getByText("Request was cancelled.")).toBeTruthy(),
    );
    await advance(2000);

    expect(streamCalls).toBe(2);
    expect(textarea.value).toBe(QUESTION);
  });

  it("pressing Enter with an empty input after an error does not re-send", async () => {
    renderWidget();
    await sendQuestion();

    streamHandles[0].controller.error(new Error("boom"));
    await waitForSync(() =>
      expect(screen.getByText("boom")).toBeTruthy(),
    );
    expect(streamCalls).toBe(1);

    // The send button is disabled with an empty input; Enter must not
    // bypass that by resurrecting the last question.
    const textarea = screen.getByPlaceholderText(
      "Ask about rates, spikes...",
    ) as HTMLTextAreaElement;
    expect(textarea.value).toBe("");
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });
    await advance(500);
    expect(streamCalls).toBe(1);
  });

  it("the 30s timeout does not fire once content has started streaming", async () => {
    renderWidget();
    await sendQuestion();

    // Stream a full answer, then leave the stream open with no done
    // event, exactly as the live re-check observed.
    await act(async () => {
      streamHandles[0].controller.enqueue(
        new TextEncoder().encode(
          'event: token\ndata: {"token": "## Property Overview\\n\\nRate: $137.50/night."}\n\n',
        ),
      );
      await Promise.resolve();
    });
    await waitForSync(() =>
      expect(screen.getByText(/Property Overview/)).toBeTruthy(),
    );

    await advance(31000);

    expect(
      screen.queryByText(/Pulse took too long to respond/),
    ).toBeNull();
    expect(streamCalls).toBe(1);
  });

  it("the 30s timeout still fires while the turn is genuinely waiting", async () => {
    renderWidget();
    await sendQuestion();

    // No SSE event at all for 30 seconds.
    await advance(31000);

    await waitForSync(() =>
      expect(
        screen.getByText(/Pulse took too long to respond \(30 seconds\)/),
      ).toBeTruthy(),
    );
    expect(streamCalls).toBe(1);
  });
});

describe("Pulse greeting from the backend (FE-25, FE-29, FE-30)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_BACKEND_URL", BACKEND);
    localStorage.clear();
    installFetch();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("the opening greeting comes from the session response", async () => {
    renderWidget();
    await waitForSync(() =>
      expect(screen.getByText(GREETING_1)).toBeTruthy(),
    );
    // The old hard coded widget greeting is gone entirely.
    expect(
      screen.queryByText(/I'm Pulse, your Real Estate Intelligence Assistant/),
    ).toBeNull();
  });

  it("a new chat shows the greeting from the fresh session", async () => {
    renderWidget();
    await waitForSync(() =>
      expect(screen.getByText(GREETING_1)).toBeTruthy(),
    );

    fireEvent.click(screen.getByTitle("New Chat"));
    await waitForSync(() =>
      expect(screen.getByText(GREETING_2)).toBeTruthy(),
    );
    expect(screen.queryByText(GREETING_1)).toBeNull();
  });

  it("the chat input shows no version chip", async () => {
    renderWidget();
    await waitForSync(() =>
      expect(screen.getByText(GREETING_1)).toBeTruthy(),
    );
    expect(screen.queryByText("rate-monitor-v1")).toBeNull();
  });

  it("the suggested questions sit under the greeting", async () => {
    renderWidget();
    await waitForSync(() =>
      expect(screen.getByText(GREETING_1)).toBeTruthy(),
    );
    const greeting = screen.getByText(GREETING_1);
    // The button text carries a "→ " prefix, so match by role and name.
    const firstQuestion = screen.getByRole("button", {
      name: /What is the average rate in Miami\?/,
    });
    // The greeting bubble comes before the first suggested question
    // in the document, so the questions sit directly under it.
    expect(
      greeting.compareDocumentPosition(firstQuestion) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
