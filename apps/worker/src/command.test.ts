import { describe, expect, it } from "vitest";

import { SpawnCommandRunner } from "./command.js";

describe("SpawnCommandRunner", () => {
  it("terminates a child process when its signal is aborted", async () => {
    const controller = new AbortController();
    const runner = new SpawnCommandRunner();
    const command = runner.run(
      process.execPath,
      ["-e", "setInterval(() => {}, 1000)"],
      { signal: controller.signal },
    );

    setTimeout(() => controller.abort(new Error("test cancellation")), 50);

    await expect(command).rejects.toThrow();
  });
});
