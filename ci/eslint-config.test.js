import { readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const configName = "@ukhomeoffice/eslint-config-asl";
const configPath = "packages/eslint-config-asl";

describe("workspace ESLint configuration", () => {
    it("uses a private local package with development-only plugins", () => {
        const config = readJson(`${configPath}/package.json`);
        const lock = readJson("package-lock.json");

        assert.equal(config.name, configName);
        assert.equal(config.private, true);
        assert.equal(config.dependencies, undefined);
        assert.ok(config.devDependencies["eslint-config-semistandard"]);
        assert.ok(config.devDependencies["eslint-plugin-filenames"]);
        assert.deepEqual(lock.packages[`node_modules/${configName}`], {
            resolved: configPath,
            link: true
        });
        assert.equal(lock.packages["node_modules/eslint-plugin-filenames"].dev, true);
        assert.equal(lock.packages["node_modules/eslint-config-semistandard"].dev, true);
    });

    it("keeps every shared-config consumer pointed at the local workspace", () => {
        let consumers = 0;
        for (const dir of readdirSync("packages", { withFileTypes: true })) {
            if (!dir.isDirectory() || dir.name === "eslint-config-asl") continue;
            const pkg = readJson(`packages/${dir.name}/package.json`);
            assert.equal(pkg.dependencies?.[configName], undefined, `${pkg.name} must not use the config at runtime`);
            if (pkg.devDependencies?.[configName] !== undefined) {
                consumers++;
                assert.equal(pkg.devDependencies[configName], "file:../eslint-config-asl", pkg.name);
            }
        }
        assert.ok(consumers > 0, "expected packages to use the shared config");
    });
});
