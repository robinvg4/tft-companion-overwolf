export async function loadJson(path, fallback) {
  return new Promise(resolve => {
    overwolf.io.readFile(path, { encoding: "utf8" }, res => {
      if (!res?.success) return resolve(fallback);
      try {
        resolve(JSON.parse(res.content));
      } catch {
        resolve(fallback);
      }
    });
  });
}
