# Cut Open · 3D 剖面模型馆

**在线体验**　[简体中文](https://chrisouta.github.io/cut_open/?lang=zh) · [English](https://chrisouta.github.io/cut_open/?lang=en) · [日本語](https://chrisouta.github.io/cut_open/?lang=ja)

拖动滑杆，切开泰坦尼克号的船体。锅炉房里的司炉工正在铲煤，几层甲板之上，一位头等舱乘客正游向泳池边。

Cut Open 收录了 **100 个互动模型**和 **142 个动态看点**。从郑和宝船、皇帝的宫殿到空间站和魔法学校，都可以在电脑或手机浏览器里探索。

[![泰坦尼克号的 3D 剖面，左侧可选择甲板，底部滑杆控制切开船体的深度](docs/titanic.jpg)](https://chrisouta.github.io/cut_open/?lang=zh#titanic)

## 从泰坦尼克号开始

- **跟着一封信走**　[登上泰坦尼克号](https://chrisouta.github.io/cut_open/?lang=zh#titanic)，点「现场看点」，看压印机给信封盖上邮戳。再点「下一个看点」，去电报员的工作台和巴黎咖啡厅。
- **找一位泳客**　打开「地点」→「人物动作」，搜索“游泳”，点「正在游泳」。镜头会跟随泳客移动。
- **挑战「找找看」**　按线索找出船上的人物和房间。卡住时先点「提示」，再点「带我靠近」。

点击下面的图片进入对应模型，再点「现场看点」就能看到图中的细节。

| [海边水族馆](https://chrisouta.github.io/cut_open/?lang=zh#aquarium) | [汽车工厂](https://chrisouta.github.io/cut_open/?lang=zh#carworks) | [魔法学校](https://chrisouta.github.io/cut_open/?lang=zh#wizard) |
| :---: | :---: | :---: |
| [![两条小丑鱼穿梭在海葵间](media/highlights/aquarium-0.webp)](https://chrisouta.github.io/cut_open/?lang=zh#aquarium) | [![气流绕过风洞里的汽车](media/highlights/carworks-0.webp)](https://chrisouta.github.io/cut_open/?lang=zh#carworks) | [![戴着王冠的青蛙从魔药中冒出来](media/highlights/wizard-0.webp)](https://chrisouta.github.io/cut_open/?lang=zh#wizard) |
| 摇摆的家 | 风洞里的汽车 | 魔药里的王子 |

## 操作指南

| 功能 | 操作 |
| --- | --- |
| 模型 | 点当前模型名称，按分类浏览或搜索。切到「新看点」可直达 42 处精选细节。 |
| 视角 | 左键拖动旋转，右键拖动平移，滚轮缩放，双击拉近。手机上单指旋转，双指平移或捏合缩放。 |
| 剖面 | 拖动底部滑杆调整剖切深度，或选择甲板、楼层。点「开始导览」后，按「下一站」逐处参观。 |
| 人物 | 点人物查看介绍，选择「跟随」「特写」或「换一位」。 |
| 场景 | 按 `n` 切换昼夜，`p` 暂停或继续，`s` 开关声音。点倍速按钮可切换 0.5×、1×、2×。 |
| 图片 | 用左右方向键或滑动翻页。部分图片可通过「到模型里看这里」返回对应位置。 |

3D 视图需要 WebGL 2。如果设备无法启动 3D，可以点「查看图片」浏览每个模型的 10 张配图。若系统开启了“减少动态效果”，场景会以暂停状态打开，点「播放」即可。

## 本地运行

项目使用原生 JavaScript 模块，仓库已包含 [Three.js](js/vendor/three/) 和[对应的许可证](js/vendor/three/LICENSE)。无需安装前端依赖或构建，有 Git 和 Python 3 即可在本地运行。

```bash
git clone --depth 1 https://github.com/chrisouta/cut_open.git
cd cut_open
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8000/>。请通过 HTTP 访问，直接双击 `index.html` 可能导致浏览器拦截模块和资源请求。

## 开发与检查

- [模型目录](js/list.js) 定义模型 ID、分组和加载入口。网址中的 `?lang=zh#titanic` 分别指定界面语言和模型，复制网址即可分享当前模型。
- [交互与渲染](js/app.js) 管理镜头、剖切和时间。[动态看点](js/spotlight.js) 负责将[场景动画](js/scenes/)与对应的模型和镜头关联起来。
- [语言文件](lang/) 提供界面和模型文案，[媒体目录](media/) 存放图片、说明和声音。

在新标签页中打开项目，等第一个模型加载完成后，在浏览器开发者工具的控制台运行[模型检查](tests/models.js)。

```js
await (await import('./tests/models.js')).checkModels(['titanic', 'aquarium'])
```

改用 `checkModels()` 可检查全部模型。检查期间会暂停动画、切换模型并移动镜头。
