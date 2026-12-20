export async function executeCode(language, code) {
  const url = import.meta.env.VITE_PISTON_EXECUTE_URL;
  if (!url) {
    return { success: false, error: "Code execution needs a configured Piston endpoint (VITE_PISTON_EXECUTE_URL)." };
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, version: "*", files: [{ content: code }] }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error("Code execution failed (HTTP " + response.status + ")");
    const { compile, run } = await response.json();
    const result = compile && compile.code !== 0 ? compile : run;
    if (result?.code !== 0) {
      return { success: false, error: result?.output || "Code execution failed" };
    }
    return { success: true, output: result.stdout ?? result.output };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
