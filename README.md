# Surge Module Release

Surge 模块、运行脚本和规则文件的公开发布仓库。原始仓库中的文件暂时保留，以便设备切换。

## 模块

- [开屏广告过滤](https://raw.githubusercontent.com/billytaoprivate/SurgeModuleRelease/main/Sgmodule/Splash-Ads.sgmodule)：[使用说明](Splash-Ads.md)。
- [YouTube 增强（本机回退版）](https://raw.githubusercontent.com/billytaoprivate/SurgeModuleRelease/main/Sgmodule/YouTube.Enhance.Local.sgmodule)：播放回退不使用第三方 Worker。

模块中的脚本地址均指向本仓库。`SurgeRules/` 中包含 ForceDirect、LocalAdvBlockList 和 USWhiteList。

脚本测试可通过 `node --test RemoveADScripts/*.test.js Sgmodule/Script/Youtube/*.test.js` 运行。
