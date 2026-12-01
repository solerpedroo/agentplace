import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const appRoot = new URL("../", import.meta.url);
const sourceRoot = new URL("src/", appRoot);

// Resolve the same source paths as the Next.js build for Node's native TS runner.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const parent = context.parentURL ?? "";
    const alias = specifier.startsWith("@/");
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    if (parent.startsWith(appRoot.href) && (alias || relative)) {
      const url = alias
        ? new URL(specifier.slice(2), sourceRoot)
        : new URL(specifier, parent);
      if (url.href.startsWith(appRoot.href) && existsSync(new URL(url.href + ".ts"))) {
        return nextResolve(url.href + ".ts", context);
      }
    }
    return nextResolve(specifier, context);
  },
});
