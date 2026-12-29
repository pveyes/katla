import { Dispatch, SetStateAction, useEffect, useState } from "react";
import LocalStorage from "./browser";

export default function createStoredState<T>(storageKey: string) {
  return function useStoredState(
    initialState: T
  ): [T, Dispatch<SetStateAction<T>>] {
    const [state, setState] = useState<T>(initialState);

    function setStoredState(action: SetStateAction<T>) {
      setState((prevState) => {
        // callers pass updater functions (e.g. resetting the game in
        // useGame); resolve them first, JSON.stringify(fn) is undefined
        // and would overwrite the saved state with "undefined"
        const nextState =
          typeof action === "function"
            ? (action as (prevState: T) => T)(prevState)
            : action;
        LocalStorage.setItem(storageKey, JSON.stringify(nextState));
        return nextState;
      });
    }

    useEffect(() => {
      function updateStateFromStorage() {
        try {
          const storedState = LocalStorage.getItem(storageKey);
          if (storedState) {
            const parsedState = JSON.parse(storedState);
            setState(parsedState);
          }
        } catch (_) {}
      }

      updateStateFromStorage();
      window.addEventListener("focus", updateStateFromStorage);
      return () => window.removeEventListener("focus", updateStateFromStorage);
    }, []);

    return [state, setStoredState];
  };
}
