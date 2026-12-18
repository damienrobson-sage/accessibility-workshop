import assert from "node:assert/strict";
import { test } from "node:test";
import { updateLocalStorage } from "../src/hooks/localStorageTransaction.ts";
import { getHexContrastRatio } from "../src/utils/contrast-checker.ts";

test("concurrent updates preserve both results and a failed write leaves them intact", async (t) => {
  const key = "challenge-states";
  let stored = null;
  let failWrite = false;
  let queue = Promise.resolve();

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: () => stored,
        setItem: (_key, value) => {
          if (failWrite) throw new Error("Storage unavailable");
          stored = value;
        },
      },
    },
  });
  const previousNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    "navigator",
  );
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      locks: {
        request: (name, callback) => {
          assert.equal(name, "aw:challenge-states");
          const result = queue.then(callback);
          queue = result.catch(() => {});
          return result;
        },
      },
    },
  });
  t.after(() => {
    delete globalThis.window;
    if (previousNavigator) {
      Object.defineProperty(globalThis, "navigator", previousNavigator);
    } else {
      delete globalThis.navigator;
    }
  });

  await Promise.all([
    updateLocalStorage(key, {}, (previous) => ({ ...previous, first: true })),
    updateLocalStorage(key, {}, (previous) => ({ ...previous, second: false })),
  ]);
  assert.deepEqual(JSON.parse(stored), { first: true, second: false });

  failWrite = true;
  await assert.rejects(updateLocalStorage(key, {}, {}), /Storage unavailable/);
  assert.deepEqual(JSON.parse(stored), { first: true, second: false });

  failWrite = false;
  await updateLocalStorage(key, {}, {});
  assert.deepEqual(JSON.parse(stored), {});
});

test("hex contrast handles identical colours and both challenge thresholds", () => {
  assert.equal(getHexContrastRatio("#ffffff", "#ffffff"), 1);
  assert.equal(getHexContrastRatio("#000000", "#ffffff"), 21);
  const ratio = getHexContrastRatio("#888888", "#ffffff");
  assert.ok(ratio >= 3 && ratio < 4.5);
});
