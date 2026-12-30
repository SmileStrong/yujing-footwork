# 羽径 · 男单步法图谱

[在线使用](https://smilestrong.github.io/yujing-footwork/) · 默认路线为中心到右前场，右手持拍，身高参考值 175 cm。

选择起、终点和主动或被动情境。网址片段例如 #731 对应 7 → 3、被动（0 为主动，1 为被动）。拖动场地旋转，点击阶段跳转。手机端点击地点名称展开九点图。

## 案例和限制

- 球场采用 5.18 × 6.70 m 的单打半场。九分区为教学选择。依据 [ShuttleSet](https://github.com/wywyWang/CoachAI-Projects/tree/main/ShuttleSet)（Wang 等，[KDD 2023](https://arxiv.org/abs/2306.04948)）公开标注，用场地四角将击球者站位投影到球场平面。将远端球员转为自身朝向，按横向 ±0.75 m、距网 2.35 和 4.45 m 划区。
- 对同一回合相隔两拍的站位匹配路线。按照末拍球种、击球高度和对方来球估计压力，优先选择靠近区域中心的片段。杀球、扑球偏主动，挡网、防守回挑等偏被动。存在标注误差、战术例外和转播剪辑误差，未逐段人工核验。回合编号按数据集，可能与屏幕比分不一致。
- matches.js 存放 BWF TV 视频标识及三个触球时刻（秒），不包含录像。通过 YouTube IFrame API 联动，教学进度的 0%、19%、75% 分别对应己方上一拍、对方击球、己方下一拍。回动续播 0.65 秒。第三方播放器可能因地区、网络、广告、缓冲、时间精度等影响同步。B 站仅为同场搜索入口。
- skeleton.js 是参数化教学示意，基于球场坐标、简化关节运动与三维透视投影。动作细节依路线组合，未针对每个球员校准。教学参考 [BWF 二级教材](https://www.badminton-israel.co.il/newsNdata/General/CoachEducationBWF/BWF_Coach_Manual_Level_2.pdf#page=96) 和 [香港中文大学讲义](https://www.cuhk.edu.hk/peu/Intranet/subjectmaterials/handouts/2018/NBD.pdf#page=6)。
- 本地提取需要自备有权使用的录像。点击目标球员腰部，按 15 Hz 运行 [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js)，以相邻帧髋部位置选人。视频不上传。识别仅替换人体姿态，球场位移仍来自教学路线。远景、遮挡、跳切容易误检，不用于运动学测量。

## 运行

在目录里运行 `python -m http.server 8000` 并访问 http://localhost:8000/ 。静态文件直接发布到 GitHub Pages 的 main 分支根目录，无构建过程。
