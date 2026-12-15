## [1.1.0](https://github.com/peiyanlu/utils/compare/test-tools%401.0.1...test-tools%401.1.0) (2026-12-15)

### ✨ 新功能

* 扩展 Tool/GitTool API 并增强 hooks 实现 ([cb6f83d](https://github.com/peiyanlu/utils/commit/cb6f83d4d004ec21afd11dbc8d377dd248413d9d))

## <small>[1.0.1](https://github.com/peiyanlu/utils/compare/test-tools%401.0.0...test-tools%401.0.1) (2026-11-19)</small>

### 🐛 Bug 修复

* 修复 `readFileSync` 参数 ([9e0d875](https://github.com/peiyanlu/utils/commit/9e0d875510583801a156938527951c66d27acc0e))

## 1.0.0 (2026-11-05)

### ⚠ BREAKING CHANGES

* 移除废弃的临时目录 API ([c2f1a4e](https://github.com/peiyanlu/utils/commit/c2f1a4ec6000dd0a380e86262377f9272b0b5e46))
  - `ROOT_DIR`、`TEST_TMP_DIR_NAME` → `TEST_TEMP_DIR_NAME`
  - `TEST_TMP_ROOT`、`TEST_TMP_DIR` → `TEST_TEMP_DIR`
  - `createTempDir` → `createTempDirectory`

### ♻️ 代码重构

* 移除废弃的临时目录 API ([c2f1a4e](https://github.com/peiyanlu/utils/commit/c2f1a4ec6000dd0a380e86262377f9272b0b5e46))

## <small>[0.0.7](https://github.com/peiyanlu/test-tools/compare/v0.0.6...v0.0.7) (2026-08-04)</small>

### ✨ 新功能

* **hooks:** 添加环境变量支持和生命周期回调 ([df55b0c](https://github.com/peiyanlu/test-tools/commit/df55b0cf42630c25e1b1644ca758cfad90c7a807))

## <small>[0.0.6](https://github.com/peiyanlu/test-tools/compare/v0.0.5...v0.0.6) (2026-08-04)</small>

### ♻️ 代码重构

* 重构 useToolWithManager ([52ce425](https://github.com/peiyanlu/test-tools/commit/52ce425cf6151eeb222219bb12457a03e03ae022))

## <small>[0.0.5](https://github.com/peiyanlu/test-tools/compare/v0.0.4...v0.0.5) (2026-08-03)</small>

### ✨ 新功能

* 简化管理器设计 ([7ef167b](https://github.com/peiyanlu/test-tools/commit/7ef167b2ef911820fa7c2694ea2151919b62f9e0))
* 增强管理器功能 ([1931264](https://github.com/peiyanlu/test-tools/commit/1931264519448d8f890a079a3637a73ba96902c0))

## <small>[0.0.4](https://github.com/peiyanlu/test-tools/compare/v0.0.3...v0.0.4) (2026-07-22)</small>

### ✨ 新功能

* 增强工具并重构临时目录函数 ([714bb7f](https://github.com/peiyanlu/test-tools/commit/714bb7fd5e5ff008d67d7d35f52c37113f6e7805))

## <small>[0.0.3](https://github.com/peiyanlu/test-tools/compare/v0.0.2...v0.0.3) (2026-07-15)</small>

### ✨ 新功能

* 增强 Git 工具功能 ([92393ba](https://github.com/peiyanlu/test-tools/commit/92393bae5cf3b0dc149eef5ea36e3909a326c501))

### ♻️ 代码重构

* 适配 isolatedDeclarations 类型声明要求 ([452f987](https://github.com/peiyanlu/test-tools/commit/452f98712d65419fdcc436e2d1c5440d3e3d145e))

## <small>[0.0.2](https://github.com/peiyanlu/test-tools/compare/v0.0.1...v0.0.2) (2026-06-27)</small>

### ✨ 新功能

* 增强工具功能 ([29901de](https://github.com/peiyanlu/test-tools/commit/29901de16d8aaf31a593cc428c9f347e929cccdd))

## <small>0.0.1 (2026-06-24)</small>

### ✨ 新功能

* 提供基础测试工具 ([6163ee4](https://github.com/peiyanlu/test-tools/commit/6163ee4ac762e1a0ccce46dfc6f475a04f8c9329))
