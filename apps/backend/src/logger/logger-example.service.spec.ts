import { ClsServiceManager } from "nestjs-cls";
import { LoggerExampleService } from "./logger-example.service";

describe("LoggerExampleService", () => {
  const cls = ClsServiceManager.getClsService();
  const service = new LoggerExampleService(cls);

  function captureOutput(run: () => void): string {
    const lines: string[] = [];
    const write = (chunk: unknown): boolean => {
      lines.push(String(chunk));
      return true;
    };
    const stdout = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(write as never);
    const stderr = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(write as never);

    try {
      run();
      return lines.join("");
    } finally {
      stdout.mockRestore();
      stderr.mockRestore();
    }
  }

  it("prefixes each line with the request id and the logger context", () => {
    const output = captureOutput(() => {
      const result = cls.runWith({ queryId: "demo-request" }, () =>
        service.run(false),
      );

      expect(result.queryId).toBe("demo-request");
      expect(result.skipped).toBe(false);
      expect(result.wrote).toContain("warn: circular value (must not throw)");
    });

    expect(output).toContain("[demo-request] info line");
    expect(output).toContain("[demo-request] warning line");
    expect(output).toContain("[demo-request] error line");
    expect(output).toContain("[demo-request] debug line");
    expect(output).toContain("[demo-request] verbose line");
    expect(output).toContain("[demo-request] fatal line");
    expect(output).toContain("demo-request");
    expect(output).toContain("[LoggerExampleService]");
    expect(output).toContain("[demo-request] circular value");
  });

  it("writes nothing when skipLogs is set", () => {
    const output = captureOutput(() => {
      const result = cls.runWith({ queryId: "demo-request" }, () =>
        service.run(true),
      );

      expect(result.skipped).toBe(true);
      expect(result.wrote).toEqual([]);
    });

    expect(output).toBe("");
  });
});
