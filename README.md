# 雷子恒的个人网站

中文个人作品集，保留CampusMind校园智能知识库介绍，收录五个可操作的前端学习工具。

[打开在线作品集](https://17386007248-lang.github.io/personal-web/)

新增工具可直接使用：[离散数学](https://17386007248-lang.github.io/personal-web/projects/discrete-math/index.html) · [单摆实验](https://17386007248-lang.github.io/personal-web/projects/pendulum-lab/index.html) · [学习任务](https://17386007248-lang.github.io/personal-web/projects/study-planner/index.html)。

## 项目

| 项目 | 功能 | 入口 |
| --- | --- | --- |
| CampusMind | 校园文档知识库，独立仓库中的已有项目 | [源码](https://github.com/17386007248-lang/CampusMind) |
| Matrix Lab | 2×2/3×3运算、求逆过程、二维变换图 | [演示](projects/matrix-lab/index.html) · [说明](projects/matrix-lab/README.md) |
| Sort Lab | 冒泡/插入/选择排序、单步、暂停、调速、计数 | [演示](projects/sorting-lab/index.html) · [说明](projects/sorting-lab/README.md) |
| Discrete Math | 命题真值表、公式分类、关系性质判断 | [页面](projects/discrete-math/index.html) · [说明](projects/discrete-math/README.md) |
| Pendulum Lab | 周期换算、线性拟合、重力加速度、CSV 导出 | [页面](projects/pendulum-lab/index.html) · [说明](projects/pendulum-lab/README.md) |
| Study Planner | 课程任务、截止日期、本地保存、JSON 备份 | [页面](projects/study-planner/index.html) · [说明](projects/study-planner/README.md) |

## 运行

HTML、CSS、原生JavaScript，无框架、无第三方运行依赖。在根目录运行：

```bash
python3 -m http.server 8000
```

访问 [http://localhost:8000](http://localhost:8000)。新增实验室使用ES模块，请通过HTTP打开，直接双击HTML可能被浏览器的模块安全策略阻止。

## 测试

需要Node.js 20或以上，无需npm install。

```bash
npm test
```

测试计算核心与算法轨迹，包括矩阵求逆与已知解、奇异和非法输入、排序结果/计数/数据独立性。界面点击与手机布局另需浏览器检查。

## 文件结构

```text
index.html                   个人介绍与六个项目入口
style.css                    首页样式
projects/labs.css            实验室共用样式
projects/matrix-lab/          矩阵页面、计算核心及说明
projects/sorting-lab/         排序页面、算法核心及说明
projects/discrete-math/       离散数学工具箱
projects/pendulum-lab/        单摆实验分析
projects/study-planner/       学习任务管理器
projects/shared.css          新增学习工具的共用样式
tests/                       五个工具的核心功能测试
docs/ASSESSMENT.md            演示顺序、实现讲解与功能边界
```

## 展示准备

参见[演示与讲解准备](docs/ASSESSMENT.md)。新项目为浏览器本地演示，不需要账号、不上传输入、不依赖后端API。CampusMind仍由其独立仓库提供实现。

## 部署

本仓库通过 GitHub Pages 从 main 分支根目录发布；2026-12-07 已验证新项目上线。后续修改提交后，请等待 Actions 中的 pages build and deployment 完成，再查看网页。

## 2026-12-07 更新

在原有矩阵与排序实验室基础上，增加离散数学、单摆实验和学习任务三个项目，并补充核心逻辑测试。五个前端工具均不需要后端服务，输入数据只在浏览器内处理。学习任务按浏览器保存，清除网站数据前请导出备份。

单摆页面提供的是模拟演示数据，摆角修正采用近似公式，适合课堂数据处理练习；详见该项目说明。
