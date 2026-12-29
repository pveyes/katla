import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";

import createStoredState from "../useStoredState";

const useCounter = createStoredState<{ count: number }>("katla:test-counter");

beforeEach(() => {
  window.localStorage.clear();
});

test("a plain value is saved to localStorage", () => {
  const { result } = renderHook(() => useCounter({ count: 0 }));

  act(() => {
    result.current[1]({ count: 1 });
  });

  expect(result.current[0]).toEqual({ count: 1 });
  expect(window.localStorage.getItem("katla:test-counter")).toBe(
    JSON.stringify({ count: 1 })
  );
});

// useGame resets the board with an updater function. That used to be
// stringified as-is: JSON.stringify(fn) is undefined, so the saved game
// was overwritten with the string "undefined" and lost on reload.
test("an updater function is resolved before it is saved", () => {
  const { result } = renderHook(() => useCounter({ count: 1 }));

  act(() => {
    result.current[1]((prev) => ({ count: prev.count + 1 }));
  });

  expect(result.current[0]).toEqual({ count: 2 });
  expect(window.localStorage.getItem("katla:test-counter")).toBe(
    JSON.stringify({ count: 2 })
  );
});
