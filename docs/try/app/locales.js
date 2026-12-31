(function (root, factory) {
    const isModule = typeof module !== 'undefined' && module.exports;
    const api = factory(isModule ? require('./translations') : root.CameraHubTranslations);
    if (isModule)
        module.exports = api;
    else
        root.CameraHubLocales = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (translations) {
    const messages = {
        'Settings': ['设置', '設定'],
        'Settings…': ['设置…', '設定…'],
        'Settings (⌘,)': ['设置 (⌘,)', '設定 (⌘,)'],
        'Settings (Ctrl+,)': ['设置 (Ctrl+,)', '設定 (Ctrl+,)'],
        'Language': ['语言', '語言'],
        'Done': ['完成', '完成'],
        'Choose how Camera Hub looks and which language it uses.': ['选择 Camera Hub 的外观和语言。', '選擇 Camera Hub 的外觀與語言。'],
        'Add camera': ['添加摄像机', '加入攝影機'],
        'Add Camera (⌘N)': ['添加摄像机 (⌘N)', '加入攝影機 (⌘N)'],
        'Add Camera (Ctrl+N)': ['添加摄像机 (Ctrl+N)', '加入攝影機 (Ctrl+N)'],
        'Add Camera…': ['添加摄像机…', '加入攝影機…'],
        'Add a Camera': ['添加摄像机', '加入攝影機'],
        'Pick the app or recorder your camera uses.': ['选择摄像机所用的应用或录像机。', '選擇攝影機使用的 App 或錄影機。'],
        'New camera on a system you have': ['在现有系统上添加新摄像机', '在現有系統上加入新攝影機'],
        'Connect a system': ['连接系统', '連接系統'],
        'NVR or DVR recorder': ['NVR 或 DVR 录像机', 'NVR 或 DVR 錄影機'],
        'HomeBase & cameras': ['HomeBase 与摄像机', 'HomeBase 與攝影機'],
        'Account or IP address': ['账户或 IP 地址', '帳號或 IP 位址'],
        'Any RTSP address': ['任何 RTSP 地址', '任何 RTSP 位址'],
        'Add Your First Camera': ['添加第一台摄像机', '加入第一台攝影機'],
        'Camera systems': ['摄像机系统', '攝影機系統'],
        Menu: ['菜单', '選單'],
        'App menu': ['应用菜单', 'App 選單'],
        'Hide sidebar': ['隐藏侧边栏', '隱藏側邊欄'],
        'Show sidebar': ['显示侧边栏', '顯示側邊欄'],
        'Search cameras': ['搜索摄像机', '搜尋攝影機'],
        Search: ['搜索', '搜尋'],
        'All Cameras': ['所有摄像机', '所有攝影機'],
        Favorites: ['收藏夹', '我的最愛'],
        'Hidden Cameras': ['隐藏的摄像机', '隱藏的攝影機'],
        'Camera Events': ['摄像机事件', '攝影機事件'],
        'Camera Alerts': ['摄像机提醒', '攝影機提醒'],
        'Camera events': ['摄像机事件', '攝影機事件'],
        'Camera alerts': ['摄像机提醒', '攝影機提醒'],
        'Events from the last 28 days, newest first.': ['最近 28 天的事件，按时间从新到旧排列。', '最近 28 天的事件，依時間由新到舊排列。'],
        'Refresh events': ['刷新事件', '重新整理事件'],
        'Loading camera events…': ['正在加载摄像机事件…', '正在載入攝影機事件…'],
        'No camera events in the last 28 days.': ['最近 28 天没有摄像机事件。', '最近 28 天沒有攝影機事件。'],
        'Camera events could not be loaded.': ['无法加载摄像机事件。', '無法載入攝影機事件。'],
        'Add an event-capable camera system to see activity here.': ['添加支持事件的摄像机系统，即可在此查看活动。', '加入支援事件的攝影機系統，即可在此查看活動。'],
        'Recordings are stored on Eufy HomeBase and cannot be listed individually.': ['录像保存在 Eufy HomeBase，无法逐条列出。', '錄影儲存在 Eufy HomeBase，無法逐筆列出。'],
        'Person detected': ['检测到人员', '偵測到人員'],
        'Vehicle detected': ['检测到车辆', '偵測到車輛'],
        'Motion detected': ['检测到移动', '偵測到移動'],
        'Camera activity detected': ['检测到摄像机活动', '偵測到攝影機活動'],
        'New camera activity was recorded.': ['记录到新的摄像机活动。', '記錄到新的攝影機活動。'],
        'Check for new camera activity every 15 minutes while Camera Hub is open.': ['Camera Hub 开启时，每 15 分钟检查一次新的摄像机活动。', 'Camera Hub 開啟時，每 15 分鐘檢查一次新的攝影機活動。'],
        'Enable desktop camera notifications': ['启用桌面摄像机通知', '啟用桌面攝影機通知'],
        'Enable camera notifications': ['启用摄像机通知', '啟用攝影機通知'],
        'New activity notifications are on.': ['已开启新的活动通知。', '已開啟新的活動通知。'],
        'Notifications are off.': ['通知已关闭。', '通知已關閉。'],
        'Desktop notifications are unavailable on this system.': ['此系统无法使用桌面通知。', '此系統無法使用桌面通知。'],
        'Add a camera system to manage alerts.': ['添加摄像机系统以管理提醒。', '加入攝影機系統以管理提醒。'],
        'This camera system does not provide searchable cloud events.': ['此摄像机系统不提供可搜索的云端事件。', '此攝影機系統不提供可搜尋的雲端事件。'],
        'Sign in with a Lorex account to enable cloud detections.': ['登录 Lorex 账户以启用云端侦测。', '登入 Lorex 帳戶以啟用雲端偵測。'],
        Systems: ['系统', '系統'],
        'Add system': ['添加系统', '加入系統'],
        'Restart to Update': ['重新启动以更新', '重新啟動以更新'],
        'Back to all cameras (Esc)': ['返回所有摄像机（Esc）', '返回所有攝影機（Esc）'],
        'Back to grid': ['返回网格视图', '返回格狀檢視'],
        'Switch camera': ['切换摄像机', '切換攝影機'],
        'How this recorder connects': ['录像机的连接方式', '錄影機的連線方式'],
        Auto: ['自动', '自動'],
        Home: ['本地', '本機'],
        Remote: ['远程', '遠端'],
        'Play All': ['全部播放', '全部播放'],
        Autoplay: ['自动播放', '自動播放'],
        'Autoplay cameras': ['自动播放摄像机', '自動播放攝影機'],
        'Grid layout': ['网格布局', '格狀配置'],
        'Automatic layout': ['自动布局', '自動配置'],
        'One column': ['一列', '一欄'],
        'Two columns': ['两列', '兩欄'],
        'Three columns': ['三列', '三欄'],
        'Full screen': ['全屏', '全螢幕'],
        'Toggle full screen': ['切换全屏', '切換全螢幕'],
        Cameras: ['摄像机', '攝影機'],
        'No results': ['没有结果', '沒有結果'],
        'Every camera, one window.': ['一扇窗口，查看所有摄像机。', '一個視窗，查看所有攝影機。'],
        'Bring your Lorex recorder, Eufy account and any RTSP camera together — live, side by side, at home or from anywhere.': [
            '将 Lorex 录像机、Eufy 账户和任何 RTSP 摄像机汇集一处，并排实时查看，无论在家还是远程。',
            '將 Lorex 錄影機、Eufy 帳戶和任何 RTSP 攝影機整合在一起，並排即時檢視，無論在家或遠端。',
        ],
        'Add Your First System': ['添加第一个系统', '加入第一個系統'],
        'Camera settings': ['摄像机设置', '攝影機設定'],
        'Close (Esc)': ['关闭（Esc）', '關閉（Esc）'],
        'Close settings': ['关闭设置', '關閉設定'],
        'Add a System': ['添加系统', '加入系統'],
        'Choose how this camera system connects.': ['选择此摄像机系统的连接方式。', '選擇此攝影機系統的連線方式。'],
        'Lorex Recorder': ['Lorex 录像机', 'Lorex 錄影機'],
        'NVR or DVR — on your home network, or from anywhere by Device ID': ['NVR 或 DVR — 通过家庭网络或设备 ID 从任何地方连接', 'NVR 或 DVR — 透過家用網路或裝置 ID 從任何地方連線'],
        'Eufy Account': ['Eufy 账户', 'Eufy 帳戶'],
        'Sign in with the account from the eufy Security app': ['使用 eufy Security 应用中的账户登录', '使用 eufy Security App 中的帳戶登入'],
        'Sign in with the YCC365 Plus app account — or add one camera by its IP address': ['使用 YCC365 Plus 应用账户登录，或通过 IP 地址添加单个摄像机', '使用 YCC365 Plus App 帳戶登入，或透過 IP 位址加入單一攝影機'],
        'Sign in with the Cam720 app account to see its cameras from anywhere — or add one camera by its IP address': ['使用 Cam720 应用账户从任何地方查看摄像机，或通过 IP 地址添加单个摄像机', '使用 Cam720 App 帳戶從任何地方查看攝影機，或透過 IP 位址加入單一攝影機'],
        'Sign in with the Arenti app account to see its cameras from anywhere — or add one camera by its IP address': ['使用 Arenti 应用账户从任何地方查看摄像机，或通过 IP 地址添加单个摄像机', '使用 Arenti App 帳戶從任何地方查看攝影機，或透過 IP 位址加入單一攝影機'],
        'Other Camera': ['其他摄像机', '其他攝影機'],
        'Reolink, Amcrest, Hikvision, Tapo — anything with an RTSP address': ['Reolink、Amcrest、Hikvision、Tapo — 任何具有 RTSP 地址的设备', 'Reolink、Amcrest、Hikvision、Tapo — 任何具有 RTSP 位址的裝置'],
        Cancel: ['取消', '取消'],
        'Camera with an RTSP Address': ['RTSP 摄像机', 'RTSP 攝影機'],
        'Paste the stream address from your camera’s manual or app, including the login.': ['粘贴摄像机说明书或应用中的串流地址（包括登录信息）。', '貼上攝影機說明書或 App 中的串流位址（包含登入資訊）。'],
        'Camera Hub finds the camera’s video stream on your home network. The IP address is under the camera’s settings in the app, or in your router.': ['Camera Hub 会在家庭网络中查找摄像机视频串流。可在应用的摄像机设置或路由器中找到 IP 地址。', 'Camera Hub 會在家用網路中尋找攝影機視訊串流。可在 App 的攝影機設定或路由器中找到 IP 位址。'],
        'Sign In to Eufy': ['登录 Eufy', '登入 Eufy'],
        'Use the email and password from the eufy Security app.': ['使用 eufy Security 应用中的电子邮件和密码。', '使用 eufy Security App 中的電子郵件和密碼。'],
        'Signing in here can sign your phone out of the eufy app. Many people make a second Eufy account, share their cameras to it from the eufy app, and use that account here.': ['在此登录可能会使手机上的 eufy 应用退出登录。您可以创建另一个 Eufy 账户，在 eufy 应用中将摄像机共享给该账户，然后在此使用。', '在此登入可能會讓手機上的 eufy App 登出。您可以建立另一個 Eufy 帳戶，在 eufy App 中將攝影機分享給該帳戶，然後在此使用。'],
        'United States': ['美国', '美國'],
        Canada: ['加拿大', '加拿大'],
        'United Kingdom': ['英国', '英國'],
        Australia: ['澳大利亚', '澳洲'],
        'New Zealand': ['新西兰', '紐西蘭'],
        Ireland: ['爱尔兰', '愛爾蘭'],
        Germany: ['德国', '德國'],
        France: ['法国', '法國'],
        Spain: ['西班牙', '西班牙'],
        Italy: ['意大利', '義大利'],
        Netherlands: ['荷兰', '荷蘭'],
        Japan: ['日本', '日本'],
        Singapore: ['新加坡', '新加坡'],
        'Hong Kong': ['中国香港', '中國香港'],
        Code: ['验证码', '驗證碼'],
        'Back to All Cameras': ['返回所有摄像机', '返回所有攝影機'],
        Expand: ['展开', '展開'],
        'Remove from Favorites': ['从收藏夹移除', '從我的最愛移除'],
        'Add to Favorites': ['添加到收藏夹', '加入我的最愛'],
        'Rename Camera…': ['重命名摄像机…', '重新命名攝影機…'],
        'High Definition': ['高清画质', '高畫質'],
        'Camera Settings…': ['摄像机设置…', '攝影機設定…'],
        Reconnect: ['重新连接', '重新連線'],
        'Rename…': ['重命名…', '重新命名…'],
        'Edit…': ['编辑…', '編輯…'],
        'Connection': ['连接方式', '連線方式'],
        Automatic: ['自动', '自動'],
        'Home Network': ['家庭网络', '家用網路'],
        'Remote (Cloud)': ['远程（云端）', '遠端（雲端）'],
        'Sign In Again…': ['重新登录…', '重新登入…'],
        'Show Cameras': ['显示摄像机', '顯示攝影機'],
        'More': ['更多选项', '更多選項'],
        'Device name': ['设备名称', '裝置名稱'],
        'Camera name': ['摄像机名称', '攝影機名稱'],
        'Check the spelling or try a different camera name.': ['请检查拼写或尝试其他摄像机名称。', '請檢查拼字或嘗試其他攝影機名稱。'],
        'No Favorites Yet': ['尚无收藏', '尚無我的最愛'],
        'Hover over a camera and click the star to keep it here — handy for the few you check most.': ['将鼠标悬停在摄像机上并点击星标，即可在此收藏常用摄像机。', '將游標停在攝影機上並按一下星號，即可在此收藏常用攝影機。'],
        'No Cameras': ['没有摄像机', '沒有攝影機'],
        'This system has no cameras to show yet.': ['此系统中暂无可显示的摄像机。', '此系統中目前沒有可顯示的攝影機。'],
        Live: ['直播', '即時'],
        'Not connected': ['未连接', '未連線'],
        'No Results': ['没有结果', '沒有結果'],
        'Connecting automatically': ['正在自动连接', '正在自動連線'],
        'Using your home network': ['正在使用家庭网络', '正在使用家用網路'],
        'Using the Lorex cloud': ['正在使用 Lorex 云端', '正在使用 Lorex 雲端'],
        'Cameras will play automatically': ['摄像机将自动播放', '攝影機將自動播放'],
        'Cameras will wait until you tap play': ['摄像机将等待您点击播放', '攝影機將等候您點擊播放'],
        'Edit Recorder': ['编辑录像机', '編輯錄影機'],
        'Edit Camera': ['编辑摄像机', '編輯攝影機'],
        Save: ['保存', '儲存'],
        'Add Recorder': ['添加录像机', '加入錄影機'],
        'Add Camera': ['添加摄像机', '加入攝影機'],
        Back: ['返回', '返回'],
        'Unchanged': ['保持不变', '保持不變'],
        'Show password': ['显示密码', '顯示密碼'],
        Appearance: ['外观', '外觀'],
        'Match System': ['跟随系统', '跟隨系統'],
        Light: ['浅色', '淺色'],
        Dark: ['深色', '深色'],
        'Hide password': ['隐藏密码', '隱藏密碼'],
        'Unchanged — paste a new address to replace it': ['保持不变 — 粘贴新地址以替换', '保持不變 — 貼上新位址以取代'],
        'Signed in as': ['当前登录账户：', '目前登入帳戶：'],
        'Using a P2P key you entered.': ['正在使用您输入的 P2P 密钥。', '正在使用您輸入的 P2P 金鑰。'],
        Change: ['更改', '變更'],
        'Sign in instead': ['改为登录', '改為登入'],
        'Update Sign-In': ['更新登录信息', '更新登入資訊'],
        'Sign In': ['登录', '登入'],
        Verify: ['验证', '驗證'],
        'Verification code': ['验证码', '驗證碼'],
        Characters: ['图中字符', '圖中文字'],
        'Eufy sent a verification code to your email. Enter it here.': ['Eufy 已向您的电子邮件发送验证码，请在此输入。', 'Eufy 已向您的電子郵件傳送驗證碼，請在此輸入。'],
        'Eufy wants to confirm you’re a person. Type the characters in the picture.': ['Eufy 需要确认您不是自动程序。请输入图片中的字符。', 'Eufy 需要確認您不是自動程式。請輸入圖片中的文字。'],
        'Retry': ['重试', '重試'],
        'Playback': ['回放', '回放'],
        'Recordings': ['录像', '錄影'],
        'Go Live': ['返回直播', '返回即時影像'],
        'Return to live view': ['返回实时画面', '返回即時畫面'],
        'Play recordings from': ['播放录像的起始时间', '播放錄影的開始時間'],
        Play: ['播放', '播放'],
        'Close playback bar': ['关闭回放栏', '關閉回放列'],
        'Loading recordings…': ['正在加载录像…', '正在載入錄影…'],
        'Find & Add': ['查找并添加', '尋找並加入'],
        'Advanced': ['高级', '進階'],
        'Test Connection': ['测试连接', '測試連線'],
        'Lorex Remote Access': ['Lorex 远程访问', 'Lorex 遠端存取'],
        'No cameras yet': ['尚无摄像机', '尚無攝影機'],
        'Check for a newer version of Camera Hub': ['检查 Camera Hub 是否有新版本', '檢查 Camera Hub 是否有新版本'],
        'Check for Updates': ['检查更新', '檢查更新'],
        'Up to date': ['已是最新版本', '已是最新版本'],
        'Update ready': ['更新已就绪', '更新已就緒'],
        'Checking…': ['正在检查…', '正在檢查…'],
        'Downloading…': ['正在下载…', '正在下載…'],
        'Not available': ['不可用', '無法使用'],
        'Couldn’t check': ['无法检查', '無法檢查'],
        'This copy of Camera Hub can’t update itself (development builds never do).': ['此版本的 Camera Hub 无法自动更新（开发版本不支持自动更新）。', '此版本的 Camera Hub 無法自動更新（開發版本不支援自動更新）。'],
        'The recorder unlocked its login — reconnecting': ['录像机登录锁定已解除，正在重新连接', '錄影機登入鎖定已解除，正在重新連線'],
        'Reconnecting all cameras': ['正在重新连接所有摄像机', '正在重新連線所有攝影機'],
        'CAMERA CONTROLS': ['摄像机控制', '攝影機控制'],
        'Pan & tilt': ['平移与倾斜', '平移與傾斜'],
        'Camera actions': ['摄像机操作', '攝影機操作'],
        'Tap a direction to adjust the view.': ['点击方向按钮调整画面。', '點擊方向按鈕調整畫面。'],
        'Control supported camera features.': ['控制摄像机支持的功能。', '控制攝影機支援的功能。'],
        'Pan and tilt': ['平移与倾斜', '平移與傾斜'],
        'Tilt up': ['向上倾斜', '向上傾斜'],
        'Tilt down': ['向下倾斜', '向下傾斜'],
        'Pan left': ['向左平移', '向左平移'],
        'Pan right': ['向右平移', '向右平移'],
        'Rotate 360°': ['旋转 360°', '旋轉 360°'],
        'Tap an arrow to move the camera in that direction.': ['点击箭头即可向该方向移动摄像机。', '點擊箭頭即可向該方向移動攝影機。'],
        'QUICK ACCESS': ['快速访问', '快速存取'],
        Presets: ['预设位置', '預設位置'],
        'Go to saved position': ['前往已保存的位置', '前往已儲存的位置'],
        Spotlight: ['聚光灯', '聚光燈'],
        'Sound Siren': ['鸣响警笛', '鳴響警笛'],
        'Siren Off': ['关闭警笛', '關閉警笛'],
        'Lights & siren': ['灯光与警笛', '燈光與警笛'],
        Recalibrate: ['重新校准', '重新校準'],
        'Stop Siren': ['停止警笛', '停止警笛'],
        'Base Alarm': ['基站警报', '基站警報'],
        'Stop Alarm': ['停止警报', '停止警報'],
        'More controls': ['更多控制', '更多控制項'],
        'Loading settings…': ['正在加载设置…', '正在載入設定…'],
        'This camera didn’t report any settings.': ['此摄像机未提供任何设置。', '此攝影機未提供任何設定。'],
        Controls: ['控制', '控制'],
        'Security mode': ['安全模式', '安全模式'],
        Status: ['状态', '狀態'],
        Detection: ['侦测', '偵測'],
        Video: ['视频', '視訊'],
        Audio: ['音频', '音訊'],
        Notifications: ['通知', '通知'],
        Recording: ['录像', '錄影'],
        Power: ['电源', '電源'],
        'Other settings': ['其他设置', '其他設定'],
        About: ['关于', '關於'],
        'Base station': ['基站', '基站'],
        Recorder: ['录像机', '錄影機'],
        On: ['开', '開'],
        Off: ['关', '關'],
        'All cameras': ['所有摄像机', '所有攝影機'],
        'Keyboard Shortcuts': ['键盘快捷键', '鍵盤快速鍵'],
        'Lorex Remote Access…': ['Lorex 远程访问…', 'Lorex 遠端存取…'],
        'Find…': ['查找…', '尋找…'],
        File: ['文件', '檔案'],
        Edit: ['编辑', '編輯'],
        View: ['显示', '檢視'],
        Window: ['窗口', '視窗'],
        Help: ['帮助', '說明'],
        'No Systems': ['没有系统', '沒有系統'],
        OK: ['好', '好'],
        Name: ['名称', '名稱'],
        'IP address': ['IP 地址', 'IP 位址'],
        'home network': ['家庭网络', '家用網路'],
        'from anywhere': ['远程访问', '遠端存取'],
        Username: ['用户名', '使用者名稱'],
        Password: ['密码', '密碼'],
        'HTTP port': ['HTTP 端口', 'HTTP 連接埠'],
        'RTSP port': ['RTSP 端口', 'RTSP 連接埠'],
        Channels: ['通道数', '頻道數'],
        'Stream format': ['串流格式', '串流格式'],
        Standard: ['标准', '標準'],
        Alternate: ['备用', '替代'],
        'View from anywhere': ['随时随地查看', '隨時隨地檢視'],
        'Sign in with your Lorex Home account to watch by Device ID when you’re away from home. Not needed for home viewing.': ['使用 Lorex Home 账户登录，即可在外出时通过设备 ID 观看。仅在家庭网络中观看时无需登录。', '使用 Lorex Home 帳戶登入，即可在外出時透過裝置 ID 觀看。僅在家用網路中觀看時無需登入。'],
        'Lorex e-mail': ['Lorex 电子邮件', 'Lorex 電子郵件'],
        'Lorex password': ['Lorex 密码', 'Lorex 密碼'],
        'Stored encrypted on this computer and only used to sign in to Lorex.': ['凭据已加密保存在此电脑上，仅用于登录 Lorex。', '憑證已加密儲存在此電腦上，僅用於登入 Lorex。'],
        'Use a P2P key instead…': ['改用 P2P 密钥…', '改用 P2P 金鑰…'],
        'Save Key': ['保存密钥', '儲存金鑰'],
        'Remove': ['移除', '移除'],
        'Only to sign in again': ['仅用于重新登录', '僅用於重新登入'],
        Email: ['电子邮件', '電子郵件'],
        Country: ['国家/地区', '國家/地區'],
        'Often blank, or the one set in the Cam720 app': ['通常留空，或使用 Cam720 应用中设置的密码', '通常留白，或使用 Cam720 App 中設定的密碼'],
        'Turn on ONVIF in the Arenti app; use that password': ['在 Arenti 应用中启用 ONVIF，并使用该密码', '在 Arenti App 中啟用 ONVIF，並使用該密碼'],
        'Lorex Home account': ['Lorex Home 账户', 'Lorex Home 帳戶'],
        'client name and key': ['客户端名称和密钥', '用戶端名稱和金鑰'],
        'Sign in with your Lorex Home account to watch by Device ID when you\'re away from home. Not needed for home viewing.': ['使用 Lorex Home 账户登录，即可在外出时通过设备 ID 观看。仅在家庭网络中观看时无需登录。', '使用 Lorex Home 帳戶登入，即可在外出時透過裝置 ID 觀看。僅在家用網路中觀看時無需登入。'],
        'Viewing a Lorex recorder away from home goes through Lorex\'s peer-to-peer cloud. Sign in with your': ['在家以外的地方观看 Lorex 录像机需要通过 Lorex 点对点云端。请使用您的', '在家以外的地方觀看 Lorex 錄影機需要透過 Lorex 點對點雲端。請使用您的'],
        'and Camera Hub gets the cloud key for you — and refreshes it automatically when it expires. Your e-mail and password are stored encrypted on this computer and only used to sign in to Lorex.': ['登录，Camera Hub 会为您获取云端密钥，并在密钥过期时自动更新。电子邮件和密码会加密保存在此电脑上，仅用于登录 Lorex。', '登入，Camera Hub 會為您取得雲端金鑰，並在金鑰到期時自動更新。電子郵件和密碼會加密儲存在此電腦上，僅用於登入 Lorex。'],
        'If you’d rather not store your Lorex password, paste the P2P': ['如果您不想保存 Lorex 密码，请粘贴 Lorex 应用使用的 P2P', '如果您不想儲存 Lorex 密碼，請貼上 Lorex App 使用的 P2P'],
        'If you\'d rather not store your Lorex password, paste the P2P': ['如果您不想保存 Lorex 密码，请粘贴 Lorex 应用使用的 P2P', '如果您不想儲存 Lorex 密碼，請貼上 Lorex App 使用的 P2P'],
        'the Lorex app uses (see the README). Entered this way, the key won’t auto-refresh — you’ll re-enter it when it expires.': ['（请参阅 README）。手动输入的密钥不会自动更新 — 过期后需要重新输入。', '（請參閱 README）。手動輸入的金鑰不會自動更新 — 到期後需要重新輸入。'],
        'the Lorex app uses (see the README). Entered this way, the key won\'t auto-refresh — you\'ll re-enter it when it expires.': ['（请参阅 README）。手动输入的密钥不会自动更新 — 过期后需要重新输入。', '（請參閱 README）。手動輸入的金鑰不會自動更新 — 到期後需要重新輸入。'],
        'This build doesn\'t include the tunnel helper for your computer, so remote access can\'t be used here.': ['此版本未包含适用于此电脑的隧道辅助程序，因此无法使用远程访问。', '此版本未包含適用於此電腦的通道輔助程式，因此無法使用遠端存取。'],
        'YCC365 Plus Account': ['YCC365 Plus 账户', 'YCC365 Plus 帳戶'],
        'Arenti Account': ['Arenti 账户', 'Arenti 帳戶'],
        'Cam720 Account': ['Cam720 账户', 'Cam720 帳戶'],
        'Standard (/cam/realmonitor)': ['标准 (/cam/realmonitor)', '標準 (/cam/realmonitor)'],
        'Alternate (/Streaming/Channels)': ['备用 (/Streaming/Channels)', '替代 (/Streaming/Channels)'],
        'Previous camera (←)': ['上一台摄像机（←）', '上一台攝影機（←）'],
        'Next camera (→)': ['下一台摄像机（→）', '下一台攝影機（→）'],
        'Previous camera': ['上一台摄像机', '上一台攝影機'],
        'Next camera': ['下一台摄像机', '下一台攝影機'],
        'Start every camera in this view': ['启动此视图中的所有摄像机', '啟動此檢視中的所有攝影機'],
        'Start cameras automatically when the app opens or you switch views': ['打开应用或切换视图时自动启动摄像机', '開啟 App 或切換檢視時自動啟動攝影機'],
        'e.g. House DVR': ['例如：家用 DVR', '例如：家用 DVR'],
        'e.g. Garage': ['例如：车库', '例如：車庫'],
        'e.g. Cottage Cameras': ['例如：度假屋摄像机', '例如：度假屋攝影機'],
        'e.g. Driveway': ['例如：车道', '例如：車道'],
        'e.g. Eufy cameras': ['例如：Eufy 摄像机', '例如：Eufy 攝影機'],
        Camera: ['摄像机', '攝影機'],
        'Add the': ['添加', '加入'],
        'for home viewing, the': ['用于家庭网络观看，', '用於家用網路觀看，'],
        ' for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder’s own login.': ['用于远程访问，或同时填写 — Camera Hub 会自动选择可用方式。请使用录像机本身的登录信息。', '用於遠端存取，或同時填寫 — Camera Hub 會自動選擇可用方式。請使用錄影機本身的登入資訊。'],
        'for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder\'s own login.': ['用于远程访问，或同时填写 — Camera Hub 会自动选择可用方式。请使用录像机本身的登录信息。', '用於遠端存取，或同時填寫 — Camera Hub 會自動選擇可用方式。請使用錄影機本身的登入資訊。'],
        'Add a camera by IP address instead…': ['改为通过 IP 地址添加摄像机…', '改為透過 IP 位址加入攝影機…'],
        'Sign in with the account from the YCC365 Plus app to see its cameras from anywhere, through the YCC365 Plus cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': ['使用 YCC365 Plus 应用账户登录，即可通过云端从任何地方查看摄像机。电子邮件和密码会加密保存在此电脑上，仅用于登录该云服务。', '使用 YCC365 Plus App 帳戶登入，即可透過雲端從任何地方查看攝影機。電子郵件和密碼會加密儲存在此電腦上，僅用於登入該雲端服務。'],
        'Sign in with the account from the Arenti app to see its cameras from anywhere, through the Arenti (Meari) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': ['使用 Arenti 应用账户登录，即可通过 Arenti（Meari）云端从任何地方查看摄像机。电子邮件和密码会加密保存在此电脑上，仅用于登录该云服务。', '使用 Arenti App 帳戶登入，即可透過 Arenti（Meari）雲端從任何地方查看攝影機。電子郵件和密碼會加密儲存在此電腦上，僅用於登入該雲端服務。'],
        'Sign in with the account from the Cam720 app to see its cameras from anywhere, through the Cam720 (JOOAN) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': ['使用 Cam720 应用账户登录，即可通过 Cam720（JOOAN）云端从任何地方查看摄像机。电子邮件和密码会加密保存在此电脑上，仅用于登录该云服务。', '使用 Cam720 App 帳戶登入，即可透過 Cam720（JOOAN）雲端從任何地方查看攝影機。電子郵件和密碼會加密儲存在此電腦上，僅用於登入該雲端服務。'],
        'This build doesn’t include the tunnel helper for your computer, so remote access can’t be used here.': ['此版本未包含适用于此电脑的隧道辅助程序，因此无法使用远程访问。', '此版本未包含適用於此電腦的通道輔助程式，因此無法使用遠端存取。'],
        'Connecting…': ['正在连接…', '正在連線…'],
        'Reconnecting…': ['正在重新连接…', '正在重新連線…'],
        'Can’t connect right now — tap Retry': ['暂时无法连接 — 点击重试', '暫時無法連線 — 點擊重試'],
        'Paused so the HD camera gets the full connection': ['已暂停，以便高清摄像机使用完整带宽', '已暫停，以便高畫質攝影機使用完整頻寬'],
        'Autoplay is off — tap to play': ['自动播放已关闭 — 点击播放', '自動播放已關閉 — 點擊播放'],
        'Battery camera — live view starts when you ask, to save battery': ['电池摄像机 — 为节省电量，点击后才开始实时画面', '電池攝影機 — 為節省電量，點擊後才開始即時畫面'],
        'No recordings in the last 7 days': ['过去 7 天没有录像', '過去 7 天沒有錄影'],
        'Playback (recorded video)': ['回放（已录制视频）', '回放（已錄製視訊）'],
        'Switch between the low-bandwidth and full-quality stream': ['切换低带宽和全画质串流', '切換低頻寬和完整畫質串流'],
        'Expand (double-click)': ['展开（双击）', '展開（按兩下）'],
        'Streaming through the Lorex cloud': ['正在通过 Lorex 云端串流', '正在透過 Lorex 雲端串流'],
        'Streaming over your home network': ['正在通过家庭网络串流', '正在透過家用網路串流'],
        'Close recordings': ['关闭录像列表', '關閉錄影清單'],
        'Advanced — enter the P2P key manually': ['高级 — 手动输入 P2P 密钥', '進階 — 手動輸入 P2P 金鑰'],
        'Camera Hub finds the camera’s video stream on your home network.': ['Camera Hub 会在家庭网络中查找摄像机视频串流。', 'Camera Hub 會在家用網路中尋找攝影機視訊串流。'],
        'Camera Hub finds the camera\'s video stream on your home network. The IP address is under the camera\'s settings in the app, or in your router.': ['Camera Hub 会在家庭网络中查找摄像机视频串流。可在应用的摄像机设置或路由器中找到 IP 地址。', 'Camera Hub 會在家用網路中尋找攝影機視訊串流。可在 App 的攝影機設定或路由器中找到 IP 位址。'],
        'Paste the stream address from your camera\'s manual or app, including the login.': ['粘贴摄像机说明书或应用中的串流地址（包括登录信息）。', '貼上攝影機說明書或 App 中的串流位址（包含登入資訊）。'],
        'Often blank, or the one set in the app': ['通常留空，或使用应用中设置的密码', '通常留白，或使用 App 中設定的密碼'],
        'On the recorder\'s QR sticker': ['录像机二维码贴纸上的 ID', '錄影機 QR 貼紙上的 ID'],
        'Enter an IP address to test the home connection.': ['请输入 IP 地址以测试家庭网络连接。', '請輸入 IP 位址以測試家用網路連線。'],
        'Enter the camera\'s IP address.': ['请输入摄像机的 IP 地址。', '請輸入攝影機的 IP 位址。'],
        'Enter your Lorex e-mail and password to view from anywhere — or leave both blank.': ['请输入 Lorex 电子邮件和密码以远程观看，或将两项都留空。', '請輸入 Lorex 電子郵件和密碼以遠端觀看，或將兩項都留白。'],
        'Add a system': ['添加系统', '加入系統'],
        'Search cameras  (or /)': ['搜索摄像机（或 /）', '搜尋攝影機（或 /）'],
        'Jump to a system': ['切换到系统', '切換至系統'],
        'Show or hide the sidebar': ['显示或隐藏侧边栏', '顯示或隱藏側邊欄'],
        'Expand a camera': ['展开摄像机', '展開攝影機'],
        'Previous / next camera while expanded': ['展开时切换上一台/下一台摄像机', '展開時切換上一台/下一台攝影機'],
        'Back to the grid': ['返回网格视图', '返回格狀檢視'],
        'Hide Camera Hub': ['隐藏 Camera Hub', '隱藏 Camera Hub'],
        'Quit Camera Hub': ['退出 Camera Hub', '結束 Camera Hub'],
        'About Camera Hub': ['关于 Camera Hub', '關於 Camera Hub'],
        'Camera Hub is up to date': ['Camera Hub 已是最新版本', 'Camera Hub 已是最新版本'],
        'Couldn’t check for updates': ['无法检查更新', '無法檢查更新'],
        'Updates aren’t available': ['更新不可用', '更新無法使用'],
        'This copy of Camera Hub isn’t set up to update itself (development builds never are).': ['此版本的 Camera Hub 未配置自动更新（开发版本不支持自动更新）。', '此版本的 Camera Hub 未設定自動更新（開發版本不支援自動更新）。'],
        'Couldn’t install the update': ['无法安装更新', '無法安裝更新'],
        'You have the latest version,': ['您使用的是最新版本：', '您使用的是最新版本：'],
        'Enter both your Lorex e-mail and password to view from anywhere — or leave both blank.': ['请输入 Lorex 电子邮件和密码以远程观看，或将两项都留空。', '請輸入 Lorex 電子郵件和密碼以遠端觀看，或將兩項都留白。'],
        'Signed in to Lorex — remote viewing is on': ['已登录 Lorex — 远程观看已启用', '已登入 Lorex — 遠端觀看已啟用'],
        'Signed in to Lorex — remote access is on': ['已登录 Lorex — 远程访问已启用', '已登入 Lorex — 遠端存取已啟用'],
        'Remove the Lorex remote-access key?': ['要移除 Lorex 远程访问密钥吗？', '要移除 Lorex 遠端存取金鑰嗎？'],
        'Recorders will only be reachable on your home network until a key is added again.': ['重新添加密钥前，只能在家庭网络中访问录像机。', '重新加入金鑰前，只能在家用網路中存取錄影機。'],
        'Remote access removed': ['已移除远程访问', '已移除遠端存取'],
        'Remote-access key saved': ['已保存远程访问密钥', '已儲存遠端存取金鑰'],
        'Enter your Lorex e-mail.': ['请输入 Lorex 电子邮件。', '請輸入 Lorex 電子郵件。'],
        'Enter your Lorex password.': ['请输入 Lorex 密码。', '請輸入 Lorex 密碼。'],
        'Enter the client key.': ['请输入客户端密钥。', '請輸入用戶端金鑰。'],
        'Enter the code.': ['请输入验证码。', '請輸入驗證碼。'],
        'Enter a name.': ['请输入名称。', '請輸入名稱。'],
        'Enter your Eufy email and password.': ['请输入 Eufy 电子邮件和密码。', '請輸入 Eufy 電子郵件和密碼。'],
        'Eufy sign-in failed.': ['Eufy 登录失败。', 'Eufy 登入失敗。'],
        'Signed in to Eufy': ['已登录 Eufy', '已登入 Eufy'],
        'No cameras that support live view were found on this account.': ['此账户中没有找到支持实时画面的摄像机。', '此帳戶中沒有找到支援即時畫面的攝影機。'],
        'Sign in again': ['重新登录', '重新登入'],
        'Click to sign in to Eufy again': ['点击以重新登录 Eufy', '點擊以重新登入 Eufy'],
        'Connecting to Eufy…': ['正在连接 Eufy…', '正在連線 Eufy…'],
        'The recorder rejected this password': ['录像机拒绝了此密码', '錄影機拒絕了此密碼'],
        'Connected to': ['已连接到', '已連線至'],
        'Firmware': ['固件', '韌體'],
        'Device ID': ['设备 ID', '裝置 ID'],
        'Check for Updates…': ['检查更新…', '檢查更新…'],
        'Restart to Install': ['重新启动以安装', '重新啟動以安裝'],
        'Downloading Update…': ['正在下载更新…', '正在下載更新…'],
        Layout: ['布局', '配置'],
        'Four Columns': ['四列', '四欄'],
        'Toggle Sidebar': ['切换侧边栏', '切換側邊欄'],
        'Show/Hide Sidebar': ['显示/隐藏侧边栏', '顯示/隱藏側邊欄'],
        'Play All Cameras': ['播放所有摄像机', '播放所有攝影機'],
        'Turn Autoplay On/Off': ['开关自动播放', '切換自動播放'],
        'Reconnect All Cameras': ['重新连接所有摄像机', '重新連線所有攝影機'],
        'Keep Display Awake': ['保持屏幕常亮', '保持螢幕不休眠'],
        Maximize: ['最大化', '最大化'],
        Exit: ['退出', '結束'],
        'Hold to talk': ['按住说话', '按住說話'],
        'Talking… release to stop': ['正在说话… 松开即停止', '正在說話… 放開即停止'],
        'Play a sound through the camera…': ['通过摄像机播放声音…', '透過攝影機播放聲音…'],
        'Play a sound through the camera': ['通过摄像机播放声音', '透過攝影機播放聲音'],
        'Choose Sound File…': ['选择声音文件…', '選擇聲音檔案…'],
        'Clear Recent Sounds': ['清除最近播放的声音', '清除最近播放的聲音'],
        'That sound file was moved or deleted.': ['该声音文件已被移动或删除。', '該聲音檔案已被移動或刪除。'],
        'All files': ['所有文件', '所有檔案'],
        Sounds: ['声音', '聲音'],
        'Close sounds': ['关闭声音列表', '關閉聲音清單'],
        'Built-in': ['内置', '內建'],
        Recent: ['最近', '最近'],
        'No saved sounds': ['没有保存的声音', '沒有儲存的聲音'],
        'Restore Default Sounds': ['恢复默认声音', '回復預設聲音'],
        'Dog Barking': ['狗吠', '狗吠'],
        'Dog Growling': ['狗低吼', '狗低吼'],
        Alarm: ['警报', '警報'],
        'Police Siren': ['警笛', '警笛'],
        Doorbell: ['门铃', '門鈴'],
        'New Subgroup…': ['新建子分组…', '新增子群組…'],
        'New Subgroup': ['新建子分组', '新增子群組'],
        'New subgroup': ['新建子分组', '新增子群組'],
        'Edit Subgroup…': ['编辑子分组…', '編輯子群組…'],
        'Edit Subgroup': ['编辑子分组', '編輯子群組'],
        'Delete Subgroup…': ['删除子分组…', '刪除子群組…'],
        'Move to Subgroup': ['移到子分组', '移至子群組'],
        'No Subgroup': ['不在子分组', '不在子群組'],
        'Move Up': ['上移', '上移'],
        'Move Down': ['下移', '下移'],
        'Create': ['创建', '建立'],
        'Delete': ['删除', '刪除'],
        'Hidden': ['已隐藏', '已隱藏'],
        'Drag to reorder': ['拖移以排序', '拖移以排序'],
        'None picked yet': ['尚未选择', '尚未選擇'],
        'Cameras in this subgroup': ['此子分组中的摄像机', '此子群組中的攝影機'],
        'Drag cameras here, or click to choose them': ['将摄像机拖到这里，或点击选择', '將攝影機拖到這裡，或按一下選擇'],
        'Moved out of the subgroup': ['已移出子分组', '已移出子群組'],
        'A subgroup with this name already exists.': ['已有同名的子分组。', '已有同名的子群組。'],
        'Its cameras move back to the top of this page. Nothing changes on the cameras themselves.': ['其中的摄像机会回到此页面顶部，摄像机本身不会有任何变化。', '其中的攝影機會回到此頁面頂端，攝影機本身不會有任何變更。'],
    };
    const simplify = Object.fromEntries(Object.entries(messages).map(([key, values]) => [key, values[0]]));
    const traditional = Object.fromEntries(Object.entries(messages).map(([key, values]) => [key, values[1]]));
    const reverse = {
        'zh-Hans': Object.fromEntries(Object.entries(simplify).map(([key, value]) => [value, key])),
        'zh-Hant': Object.fromEntries(Object.entries(traditional).map(([key, value]) => [value, key])),
    };
    const additional = {
        fr: {
            'Camera Hub finds the camera’s video stream on your home network. The IP address is under the camera’s settings in the app, or in your router.': 'Camera Hub trouve le flux vidéo de la caméra sur votre réseau domestique. L’adresse IP se trouve dans les réglages de la caméra dans l’app, ou dans votre routeur.',
            'Signing in here can sign your phone out of the eufy app. Many people make a second Eufy account, share their cameras to it from the eufy app, and use that account here.': 'Se connecter ici peut déconnecter l’app eufy de votre téléphone. Beaucoup créent un second compte Eufy, lui partagent leurs caméras depuis l’app eufy et l’utilisent ici.',
            'Show password': 'Afficher le mot de passe',
            'Hide password': 'Masquer le mot de passe',
            'Appearance': 'Apparence',
            'Match System': 'Comme le système',
            'Light': 'Clair',
            'Dark': 'Sombre',
            'Unchanged — paste a new address to replace it': 'Inchangée — collez une nouvelle adresse pour la remplacer',
            'Signed in as': 'Connecté en tant que',
            'Using a P2P key you entered.': 'Utilise une clé P2P que vous avez saisie.',
            'Camera Hub finds the camera’s video stream on your home network.': 'Camera Hub trouve le flux vidéo de la caméra sur votre réseau domestique.',
            'The recorder unlocked its login — reconnecting': 'L’enregistreur a déverrouillé la connexion — reconnexion',
            'All cameras': 'Toutes les caméras',
            'Standard': 'Standard',
            'Alternate': 'Autre',
            ' for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder’s own login.': ' pour partout, ou les deux — Camera Hub choisit ce qui fonctionne et bascule tout seul. Utilisez l’identifiant de l’enregistreur.',
            'You have the latest version,': 'Vous avez la dernière version,',
            'Connected to': 'Connecté à',
            'Restart to Install': 'Redémarrer pour installer',
            'Settings': 'Réglages',
            'Settings…': 'Réglages…',
            'Settings (⌘,)': 'Réglages (⌘,)',
            'Settings (Ctrl+,)': 'Réglages (Ctrl+,)',
            'Language': 'Langue',
            'Done': 'Terminé',
            'Choose how Camera Hub looks and which language it uses.': 'Choisissez l’apparence et la langue de Camera Hub.',
            'New Subgroup…': 'Nouveau sous-groupe…',
            'New Subgroup': 'Nouveau sous-groupe',
            'New subgroup': 'Nouveau sous-groupe',
            'Edit Subgroup…': 'Modifier le sous-groupe…',
            'Edit Subgroup': 'Modifier le sous-groupe',
            'Delete Subgroup…': 'Supprimer le sous-groupe…',
            'Move to Subgroup': 'Déplacer vers un sous-groupe',
            'No Subgroup': 'Aucun sous-groupe',
            'Move Up': 'Monter',
            'Move Down': 'Descendre',
            'Create': 'Créer',
            'Delete': 'Supprimer',
            'Hidden': 'Masquée',
            'Drag to reorder': 'Faites glisser pour réordonner',
            'None picked yet': 'Aucune sélectionnée',
            'Cameras in this subgroup': 'Caméras de ce sous-groupe',
            'Drag cameras here, or click to choose them': 'Faites glisser des caméras ici, ou cliquez pour les choisir',
            'Moved out of the subgroup': 'Retirée du sous-groupe',
            'A subgroup with this name already exists.': 'Un sous-groupe porte déjà ce nom.',
            'Its cameras move back to the top of this page. Nothing changes on the cameras themselves.': 'Ses caméras reviennent en haut de cette page. Rien ne change sur les caméras elles-mêmes.',
            'Camera systems': 'Systèmes de caméras', Menu: 'Menu', 'App menu': 'Menu de l’application',
            'Hidden Cameras': 'Caméras masquées', 'Camera Events': 'Événements caméra',
            'Camera Alerts': 'Alertes caméra', 'Camera events': 'Événements caméra',
            'Camera alerts': 'Alertes caméra',
            'Events from the last 28 days, newest first.': 'Événements des 28 derniers jours, du plus récent au plus ancien.',
            'Refresh events': 'Actualiser les événements', 'Loading camera events…': 'Chargement des événements caméra…',
            'No camera events in the last 28 days.': 'Aucun événement caméra au cours des 28 derniers jours.',
            'Camera events could not be loaded.': 'Impossible de charger les événements caméra.',
            'Add an event-capable camera system to see activity here.': 'Ajoutez un système compatible pour consulter son activité ici.',
            'Recordings are stored on Eufy HomeBase and cannot be listed individually.': 'Les enregistrements sont stockés sur la HomeBase Eufy et ne peuvent pas être listés individuellement.',
            'Person detected': 'Personne détectée', 'Vehicle detected': 'Véhicule détecté',
            'Motion detected': 'Mouvement détecté', 'Camera activity detected': 'Activité de la caméra détectée',
            'New camera activity was recorded.': 'Une nouvelle activité de la caméra a été enregistrée.',
            'Check for new camera activity every 15 minutes while Camera Hub is open.': 'Vérifier l’activité des caméras toutes les 15 minutes lorsque Camera Hub est ouvert.',
            'Enable desktop camera notifications': 'Activer les notifications caméra sur le bureau',
            'Enable camera notifications': 'Activer les notifications caméra',
            'New activity notifications are on.': 'Les notifications d’activité sont activées.',
            'Notifications are off.': 'Les notifications sont désactivées.',
            'Desktop notifications are unavailable on this system.': 'Les notifications du bureau ne sont pas disponibles sur ce système.',
            'Add a camera system to manage alerts.': 'Ajoutez un système de caméras pour gérer les alertes.',
            'This camera system does not provide searchable cloud events.': 'Ce système ne fournit pas d’événements cloud consultables.',
            'Sign in with a Lorex account to enable cloud detections.': 'Connectez-vous à un compte Lorex pour activer les détections cloud.',
            'Hide sidebar': 'Masquer la barre latérale', 'Show sidebar': 'Afficher la barre latérale',
            'Search cameras': 'Rechercher des caméras', Search: 'Rechercher', 'All Cameras': 'Toutes les caméras',
            Favorites: 'Favoris', Systems: 'Systèmes', 'Add system': 'Ajouter un système',
            'Restart to Update': 'Redémarrer pour mettre à jour', 'No cameras yet': 'Aucune caméra pour le moment',
            'Add camera': 'Ajouter une caméra',
            'Add Camera (⌘N)': 'Ajouter une caméra (⌘N)',
            'Add Camera (Ctrl+N)': 'Ajouter une caméra (Ctrl+N)',
            'Add Camera…': 'Ajouter une caméra…',
            'Add a Camera': 'Ajouter une caméra',
            'Pick the app or recorder your camera uses.': 'Choisissez l’app ou l’enregistreur de votre caméra.',
            'New camera on a system you have': 'Nouvelle caméra sur un système existant',
            'Connect a system': 'Connecter un système',
            'NVR or DVR recorder': 'Enregistreur NVR ou DVR',
            'HomeBase & cameras': 'HomeBase et caméras',
            'Account or IP address': 'Compte ou adresse IP',
            'Any RTSP address': 'Toute adresse RTSP',
            'Add Your First Camera': 'Ajouter votre première caméra',
            'Check for a newer version of Camera Hub': 'Rechercher une nouvelle version de Camera Hub',
            'Check for Updates': 'Rechercher des mises à jour', 'Back to all cameras (Esc)': 'Retour à toutes les caméras (Échap)',
            'Back to grid': 'Retour à la grille', 'Switch camera': 'Changer de caméra',
            'How this recorder connects': 'Mode de connexion de cet enregistreur', Auto: 'Auto', Home: 'Domicile',
            Remote: 'À distance', 'Play All': 'Tout lire', Autoplay: 'Lecture automatique',
            'Autoplay cameras': 'Lecture automatique des caméras', 'Grid layout': 'Disposition de la grille',
            'Automatic layout': 'Disposition automatique', 'One column': 'Une colonne', 'Two columns': 'Deux colonnes',
            'Three columns': 'Trois colonnes', 'Four Columns': 'Quatre colonnes', 'Full screen': 'Plein écran',
            'Toggle full screen': 'Basculer en plein écran', Cameras: 'Caméras', 'No results': 'Aucun résultat',
            'Every camera, one window.': 'Toutes vos caméras, dans une seule fenêtre.',
            'Bring your Lorex recorder, Eufy account and any RTSP camera together — live, side by side, at home or from anywhere.': 'Regroupez votre enregistreur Lorex, votre compte Eufy et toutes vos caméras RTSP — en direct, côte à côte, chez vous ou à distance.',
            'Add Your First System': 'Ajouter votre premier système', 'Camera settings': 'Réglages de la caméra',
            'Close (Esc)': 'Fermer (Échap)', 'Close settings': 'Fermer les réglages', 'Add a System': 'Ajouter un système',
            'Choose how this camera system connects.': 'Choisissez le mode de connexion de ce système de caméras.',
            'Lorex Recorder': 'Enregistreur Lorex', 'NVR or DVR — on your home network, or from anywhere by Device ID': 'NVR ou DVR — sur votre réseau domestique ou à distance avec l’identifiant de l’appareil',
            'Eufy Account': 'Compte Eufy', 'Sign in with the account from the eufy Security app': 'Connectez-vous avec le compte de l’application eufy Security',
            'Sign in with the YCC365 Plus app account — or add one camera by its IP address': 'Connectez-vous avec votre compte YCC365 Plus ou ajoutez une caméra avec son adresse IP',
            'Sign in with the Cam720 app account to see its cameras from anywhere — or add one camera by its IP address': 'Connectez-vous avec votre compte Cam720 pour accéder à vos caméras à distance, ou ajoutez une caméra avec son adresse IP',
            'Sign in with the Arenti app account to see its cameras from anywhere — or add one camera by its IP address': 'Connectez-vous avec votre compte Arenti pour accéder à vos caméras à distance, ou ajoutez une caméra avec son adresse IP',
            'Other Camera': 'Autre caméra', 'Reolink, Amcrest, Hikvision, Tapo — anything with an RTSP address': 'Reolink, Amcrest, Hikvision, Tapo — toute caméra avec une adresse RTSP',
            Cancel: 'Annuler', 'Camera with an RTSP Address': 'Caméra avec adresse RTSP',
            Name: 'Nom', 'IP address': 'Adresse IP', Username: 'Nom d’utilisateur', Password: 'Mot de passe',
            'home network': 'réseau domestique', 'Device ID': 'Identifiant de l’appareil', 'from anywhere': 'à distance',
            'HTTP port': 'Port HTTP', 'RTSP port': 'Port RTSP', Channels: 'Canaux', 'Stream format': 'Format du flux',
            'Lorex e-mail': 'E-mail Lorex', 'Lorex password': 'Mot de passe Lorex',
            'Lorex Home account': 'compte Lorex Home', 'client name and key': 'nom et clé client',
            'Sign in with your Lorex Home account to watch by Device ID when you\'re away from home. Not needed for home viewing.': 'Connectez-vous avec votre compte Lorex Home pour accéder à distance à l’aide de l’identifiant de l’appareil. Inutile pour un accès à domicile.',
            'Viewing a Lorex recorder away from home goes through Lorex\'s peer-to-peer cloud. Sign in with your': 'L’accès à un enregistreur Lorex depuis l’extérieur passe par le cloud pair-à-pair de Lorex. Connectez-vous avec votre',
            'and Camera Hub gets the cloud key for you — and refreshes it automatically when it expires. Your e-mail and password are stored encrypted on this computer and only used to sign in to Lorex.': ' et Camera Hub récupérera la clé cloud et la renouvellera automatiquement à son expiration. Votre e-mail et votre mot de passe sont chiffrés sur cet ordinateur et utilisés uniquement pour vous connecter à Lorex.',
            'If you’d rather not store your Lorex password, paste the P2P': 'Si vous préférez ne pas enregistrer votre mot de passe Lorex, collez le P2P',
            'If you\'d rather not store your Lorex password, paste the P2P': 'Si vous préférez ne pas enregistrer votre mot de passe Lorex, collez le P2P',
            'the Lorex app uses (see the README). Entered this way, the key won’t auto-refresh — you’ll re-enter it when it expires.': ' utilisé par l’application Lorex (voir le README). Cette clé ne sera pas renouvelée automatiquement ; vous devrez la saisir à nouveau à son expiration.',
            'the Lorex app uses (see the README). Entered this way, the key won\'t auto-refresh — you\'ll re-enter it when it expires.': ' utilisé par l’application Lorex (voir le README). Cette clé ne sera pas renouvelée automatiquement ; vous devrez la saisir à nouveau à son expiration.',
            'This build doesn\'t include the tunnel helper for your computer, so remote access can\'t be used here.': 'Cette version ne contient pas l’utilitaire de tunnel nécessaire à cet ordinateur ; l’accès à distance est donc indisponible.',
            'YCC365 Plus Account': 'Compte YCC365 Plus', 'Arenti Account': 'Compte Arenti', 'Cam720 Account': 'Compte Cam720',
            'Standard (/cam/realmonitor)': 'Standard (/cam/realmonitor)', 'Alternate (/Streaming/Channels)': 'Alternatif (/Streaming/Channels)',
            'Previous camera (←)': 'Caméra précédente (←)', 'Next camera (→)': 'Caméra suivante (→)',
            'Previous camera': 'Caméra précédente', 'Next camera': 'Caméra suivante',
            'Start every camera in this view': 'Démarrer toutes les caméras de cette vue',
            'Start cameras automatically when the app opens or you switch views': 'Démarrer automatiquement les caméras à l’ouverture de l’application ou au changement de vue',
            'e.g. House DVR': 'ex. : DVR de la maison', 'e.g. Garage': 'ex. : Garage',
            'e.g. Cottage Cameras': 'ex. : Caméras du chalet', 'e.g. Driveway': 'ex. : Allée',
            'e.g. Eufy cameras': 'ex. : Caméras Eufy',
            Camera: 'Caméra', OK: 'OK',
            'Add the': 'Ajoutez l’', 'for home viewing, the': 'pour une connexion à domicile, l’',
            'for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder’s own login.': ' pour un accès à distance, ou les deux — Camera Hub choisit automatiquement la meilleure option. Utilisez les identifiants de l’enregistreur.',
            'for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder\'s own login.': ' pour un accès à distance, ou les deux — Camera Hub choisit automatiquement la meilleure option. Utilisez les identifiants de l’enregistreur.',
            'Camera Hub finds the camera\'s video stream on your home network. The IP address is under the camera\'s settings in the app, or in your router.': 'Camera Hub trouve le flux vidéo de la caméra sur votre réseau domestique. L’adresse IP se trouve dans les réglages de la caméra ou dans votre routeur.',
            'Paste the stream address from your camera\'s manual or app, including the login.': 'Collez l’adresse du flux indiquée dans le manuel ou l’application de la caméra, identifiants inclus.',
            'Sign in with the account from the YCC365 Plus app to see its cameras from anywhere, through the YCC365 Plus cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Connectez-vous avec votre compte YCC365 Plus pour accéder aux caméras via son cloud. Votre e-mail et votre mot de passe sont chiffrés sur cet ordinateur et utilisés uniquement pour cette connexion.',
            'Sign in with the account from the Arenti app to see its cameras from anywhere, through the Arenti (Meari) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Connectez-vous avec votre compte Arenti pour accéder aux caméras via le cloud Arenti (Meari). Votre e-mail et votre mot de passe sont chiffrés sur cet ordinateur et utilisés uniquement pour cette connexion.',
            'Sign in with the account from the Cam720 app to see its cameras from anywhere, through the Cam720 (JOOAN) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Connectez-vous avec votre compte Cam720 pour accéder aux caméras via le cloud Cam720 (JOOAN). Votre e-mail et votre mot de passe sont chiffrés sur cet ordinateur et utilisés uniquement pour cette connexion.',
            'This build doesn’t include the tunnel helper for your computer, so remote access can’t be used here.': 'Cette version ne contient pas l’utilitaire de tunnel nécessaire à cet ordinateur ; l’accès à distance est donc indisponible.',
            'Reconnecting…': 'Reconnexion…',
            'Can’t connect right now — tap Retry': 'Connexion impossible pour le moment — touchez Réessayer',
            'Paused so the HD camera gets the full connection': 'En pause pour laisser toute la bande passante à la caméra HD',
            'Autoplay is off — tap to play': 'Lecture automatique désactivée — touchez pour lire',
            'Battery camera — live view starts when you ask, to save battery': 'Caméra sur batterie — le direct démarre à la demande pour économiser la batterie',
            'Playback (recorded video)': 'Lecture (vidéo enregistrée)',
            'Switch between the low-bandwidth and full-quality stream': 'Basculer entre le flux économe en bande passante et la qualité maximale',
            'Expand (double-click)': 'Développer (double-clic)', 'Streaming through the Lorex cloud': 'Diffusion via le cloud Lorex',
            'Streaming over your home network': 'Diffusion sur votre réseau domestique',
            'On the recorder\'s QR sticker': 'Sur l’étiquette QR de l’enregistreur',
            'Enter an IP address to test the home connection.': 'Saisissez une adresse IP pour tester la connexion au réseau domestique.',
            'Enter the camera\'s IP address.': 'Saisissez l’adresse IP de la caméra.',
            'Enter your Lorex e-mail and password to view from anywhere — or leave both blank.': 'Saisissez votre e-mail et votre mot de passe Lorex pour accéder à distance, ou laissez les deux champs vides.',
            'Stored encrypted on this computer and only used to sign in to Lorex.': 'Les identifiants sont chiffrés sur cet ordinateur et utilisés uniquement pour se connecter à Lorex.',
            'Use a P2P key instead…': 'Utiliser plutôt une clé P2P…', 'Save Key': 'Enregistrer la clé',
            'Advanced — enter the P2P key manually': 'Avancé — saisir la clé P2P manuellement',
            'Only to sign in again': 'Uniquement pour se reconnecter', Email: 'E-mail', Country: 'Pays',
            'Sign in with your Lorex Home account to watch by Device ID when you’re away from home. Not needed for home viewing.': 'Connectez-vous avec votre compte Lorex Home pour accéder à l’enregistreur par identifiant lorsque vous êtes à l’extérieur. Inutile pour un accès à domicile.',
            'Often blank, or the one set in the app': 'Souvent vide, ou le mot de passe défini dans l’application',
            'Often blank, or the one set in the Cam720 app': 'Souvent vide, ou le mot de passe défini dans l’application Cam720',
            'Turn on ONVIF in the Arenti app; use that password': 'Activez ONVIF dans l’application Arenti et utilisez ce mot de passe',
            'Remove': 'Supprimer',
            'Paste the stream address from your camera’s manual or app, including the login.': 'Collez l’adresse du flux indiquée dans le manuel ou l’application de la caméra, identifiants inclus.',
            'Sign In to Eufy': 'Se connecter à Eufy', 'Use the email and password from the eufy Security app.': 'Utilisez l’adresse e-mail et le mot de passe de l’application eufy Security.',
            'United States': 'États-Unis', Canada: 'Canada', 'United Kingdom': 'Royaume-Uni', Australia: 'Australie',
            'New Zealand': 'Nouvelle-Zélande', Ireland: 'Irlande', Germany: 'Allemagne', France: 'France',
            Spain: 'Espagne', Italy: 'Italie', Netherlands: 'Pays-Bas', Japan: 'Japon', Singapore: 'Singapour', 'Hong Kong': 'Hong Kong',
            Code: 'Code', 'Back to All Cameras': 'Retour à toutes les caméras', Expand: 'Développer',
            'Remove from Favorites': 'Retirer des favoris', 'Add to Favorites': 'Ajouter aux favoris',
            'Rename Camera…': 'Renommer la caméra…', 'High Definition': 'Haute définition',
            'Camera Settings…': 'Réglages de la caméra…', Reconnect: 'Reconnecter', 'Rename…': 'Renommer…',
            'Edit…': 'Modifier…', Connection: 'Connexion', Automatic: 'Automatique', 'Home Network': 'Réseau domestique',
            'Remote (Cloud)': 'À distance (cloud)', 'Sign In Again…': 'Se reconnecter…', 'Show Cameras': 'Afficher les caméras',
            More: 'Plus d’options', 'Device name': 'Nom de l’appareil', 'Camera name': 'Nom de la caméra',
            'Check the spelling or try a different camera name.': 'Vérifiez l’orthographe ou essayez un autre nom de caméra.',
            'No Favorites Yet': 'Aucun favori pour le moment',
            'Hover over a camera and click the star to keep it here — handy for the few you check most.': 'Survolez une caméra et cliquez sur l’étoile pour l’ajouter ici — pratique pour celles que vous consultez souvent.',
            'No Cameras': 'Aucune caméra', 'This system has no cameras to show yet.': 'Ce système ne contient pas encore de caméra à afficher.',
            Live: 'En direct', 'Not connected': 'Non connecté', 'Connecting…': 'Connexion…',
            'Connecting automatically': 'Connexion automatique', 'Using your home network': 'Utilisation du réseau domestique',
            'Using the Lorex cloud': 'Utilisation du cloud Lorex', 'Cameras will play automatically': 'Les caméras se lanceront automatiquement',
            'Cameras will wait until you tap play': 'Les caméras attendront que vous lanciez la lecture',
            'Edit Recorder': 'Modifier l’enregistreur', 'Edit Camera': 'Modifier la caméra', Save: 'Enregistrer',
            'Add Recorder': 'Ajouter un enregistreur', 'Add Camera': 'Ajouter une caméra', Back: 'Retour',
            Unchanged: 'Inchangé', Change: 'Modifier', 'Sign in instead': 'Se connecter à la place',
            'Update Sign-In': 'Mettre à jour la connexion', 'Sign In': 'Se connecter', Verify: 'Vérifier',
            'Verification code': 'Code de vérification', Characters: 'Caractères',
            'Eufy sent a verification code to your email. Enter it here.': 'Eufy vous a envoyé un code de vérification par e-mail. Saisissez-le ici.',
            'Eufy wants to confirm you’re a person. Type the characters in the picture.': 'Eufy doit vérifier que vous êtes une personne. Saisissez les caractères de l’image.',
            Retry: 'Réessayer', Playback: 'Lecture', Recordings: 'Enregistrements', 'Go Live': 'Voir le direct',
            'Return to live view': 'Revenir au direct', 'Play recordings from': 'Lire les enregistrements à partir de',
            Play: 'Lire', 'Close recordings': 'Fermer les enregistrements', 'Close playback bar': 'Fermer la barre de lecture',
            'Loading recordings…': 'Chargement des enregistrements…', 'No recordings in the last 7 days': 'Aucun enregistrement au cours des 7 derniers jours',
            'Add a camera by IP address instead…': 'Ajouter plutôt une caméra par adresse IP…', 'Find & Add': 'Rechercher et ajouter',
            Advanced: 'Avancé', 'View from anywhere': 'Accès à distance', 'Test Connection': 'Tester la connexion',
            'Lorex Remote Access': 'Accès à distance Lorex', 'Up to date': 'À jour', 'Update ready': 'Mise à jour prête',
            'Checking…': 'Vérification…', 'Downloading…': 'Téléchargement…', 'Not available': 'Indisponible',
            'Couldn’t check': 'Vérification impossible',
            'Add a system': 'Ajouter un système', 'Search cameras  (or /)': 'Rechercher des caméras (ou /)',
            'Jump to a system': 'Accéder à un système', 'Show or hide the sidebar': 'Afficher ou masquer la barre latérale',
            'Expand a camera': 'Développer une caméra', 'Previous / next camera while expanded': 'Caméra précédente/suivante en mode agrandi',
            'Back to the grid': 'Retour à la grille', 'Hide Camera Hub': 'Masquer Camera Hub',
            'Quit Camera Hub': 'Quitter Camera Hub', 'About Camera Hub': 'À propos de Camera Hub',
            'Camera Hub is up to date': 'Camera Hub est à jour', 'Couldn’t check for updates': 'Impossible de vérifier les mises à jour',
            'Updates aren’t available': 'Mises à jour indisponibles',
            'This copy of Camera Hub isn’t set up to update itself (development builds never are).': 'Cette version de Camera Hub n’est pas configurée pour se mettre à jour automatiquement (ce n’est jamais le cas des versions de développement).',
            'Couldn’t install the update': 'Impossible d’installer la mise à jour',
            'Enter both your Lorex e-mail and password to view from anywhere — or leave both blank.': 'Saisissez votre adresse e-mail et votre mot de passe Lorex pour accéder à distance, ou laissez les deux champs vides.',
            'Signed in to Lorex — remote viewing is on': 'Connecté à Lorex — l’accès à distance est activé',
            'Signed in to Lorex — remote access is on': 'Connecté à Lorex — l’accès à distance est activé',
            'Remove the Lorex remote-access key?': 'Supprimer la clé d’accès à distance Lorex ?',
            'Recorders will only be reachable on your home network until a key is added again.': 'Les enregistreurs seront accessibles uniquement sur votre réseau domestique jusqu’à l’ajout d’une nouvelle clé.',
            'Remote access removed': 'Accès à distance supprimé', 'Remote-access key saved': 'Clé d’accès à distance enregistrée',
            'Enter your Lorex e-mail.': 'Saisissez votre adresse e-mail Lorex.', 'Enter your Lorex password.': 'Saisissez votre mot de passe Lorex.',
            'Enter the client key.': 'Saisissez la clé client.', 'Enter the code.': 'Saisissez le code.',
            'Enter a name.': 'Saisissez un nom.', 'Enter your Eufy email and password.': 'Saisissez votre adresse e-mail et votre mot de passe Eufy.',
            'Eufy sign-in failed.': 'Échec de la connexion à Eufy.', 'Signed in to Eufy': 'Connecté à Eufy',
            'No cameras that support live view were found on this account.': 'Aucune caméra compatible avec la vue en direct n’a été trouvée sur ce compte.',
            'Sign in again': 'Se reconnecter', 'Click to sign in to Eufy again': 'Cliquez pour vous reconnecter à Eufy',
            'Connecting to Eufy…': 'Connexion à Eufy…', 'The recorder rejected this password': 'L’enregistreur a refusé ce mot de passe',
            Firmware: 'Micrologiciel', 'Check for Updates…': 'Rechercher des mises à jour…',
            'Downloading Update…': 'Téléchargement de la mise à jour…',
            'This copy of Camera Hub can’t update itself (development builds never do).': 'Cette version de Camera Hub ne peut pas se mettre à jour automatiquement (les versions de développement ne le peuvent pas).',
            'Reconnecting all cameras': 'Reconnexion de toutes les caméras', 'No Results': 'Aucun résultat',
            'CAMERA CONTROLS': 'COMMANDES DE LA CAMÉRA', 'Pan & tilt': 'Panoramique et inclinaison',
            'Camera actions': 'Actions de la caméra', 'Tap a direction to adjust the view.': 'Touchez une direction pour ajuster la vue.',
            'Control supported camera features.': 'Contrôlez les fonctions prises en charge par la caméra.',
            'Pan and tilt': 'Panoramique et inclinaison', 'Tilt up': 'Incliner vers le haut', 'Tilt down': 'Incliner vers le bas',
            'Pan left': 'Pivoter à gauche', 'Pan right': 'Pivoter à droite', 'Rotate 360°': 'Rotation à 360°',
            'Tap an arrow to move the camera in that direction.': 'Touchez une flèche pour déplacer la caméra dans cette direction.',
            'QUICK ACCESS': 'ACCÈS RAPIDE', Presets: 'Préréglages', 'Go to saved position': 'Accéder à la position enregistrée',
            Spotlight: 'Projecteur', 'Sound Siren': 'Déclencher la sirène', 'Siren Off': 'Désactiver la sirène',
            'Lights & siren': 'Éclairage et sirène', Recalibrate: 'Recalibrer', 'Stop Siren': 'Arrêter la sirène',
            'Base Alarm': 'Alarme de la station', 'Stop Alarm': 'Arrêter l’alarme', 'More controls': 'Autres commandes',
            'Loading settings…': 'Chargement des réglages…', 'This camera didn’t report any settings.': 'Cette caméra n’a fourni aucun réglage.',
            Controls: 'Commandes', 'Security mode': 'Mode de sécurité', Status: 'État', Detection: 'Détection',
            Video: 'Vidéo', Audio: 'Audio', Notifications: 'Notifications', Recording: 'Enregistrement',
            Power: 'Alimentation', 'Other settings': 'Autres réglages', About: 'À propos',
            'Base station': 'Station de base', Recorder: 'Enregistreur', On: 'Activé', Off: 'Désactivé',
            'Keyboard Shortcuts': 'Raccourcis clavier',
            'Lorex Remote Access…': 'Accès à distance Lorex…', 'Find…': 'Rechercher…',
            File: 'Fichier', Edit: 'Édition', View: 'Présentation', Window: 'Fenêtre', Help: 'Aide',
            'No Systems': 'Aucun système', Layout: 'Disposition', 'Toggle Sidebar': 'Afficher/masquer la barre latérale',
            'Show/Hide Sidebar': 'Afficher/masquer la barre latérale', 'Play All Cameras': 'Lire toutes les caméras',
            'Turn Autoplay On/Off': 'Activer/désactiver la lecture automatique',
            'Reconnect All Cameras': 'Reconnecter toutes les caméras', 'Keep Display Awake': 'Garder l’écran activé',
            Maximize: 'Agrandir', Exit: 'Quitter',
            'Hold to talk': 'Maintenir pour parler', 'Talking… release to stop': 'Vous parlez… relâchez pour arrêter',
            'Play a sound through the camera…': 'Lire un son sur la caméra…', 'Play a sound through the camera': 'Lire un son sur la caméra',
            'Choose Sound File…': 'Choisir un fichier audio…', 'Clear Recent Sounds': 'Effacer les sons récents',
            'That sound file was moved or deleted.': 'Ce fichier audio a été déplacé ou supprimé.', 'All files': 'Tous les fichiers',
            Sounds: 'Sons', 'Close sounds': 'Fermer les sons', 'Built-in': 'Intégrés', Recent: 'Récents', 'No saved sounds': 'Aucun son enregistré',
            'Restore Default Sounds': 'Rétablir les sons par défaut', 'Dog Barking': 'Chien qui aboie', 'Dog Growling': 'Chien qui grogne',
            Alarm: 'Alarme', 'Police Siren': 'Sirène de police', Doorbell: 'Sonnette',
        },
        es: {
            'Camera Hub finds the camera’s video stream on your home network. The IP address is under the camera’s settings in the app, or in your router.': 'Camera Hub encuentra el vídeo de la cámara en tu red doméstica. La dirección IP está en los ajustes de la cámara en la app, o en tu router.',
            'Signing in here can sign your phone out of the eufy app. Many people make a second Eufy account, share their cameras to it from the eufy app, and use that account here.': 'Iniciar sesión aquí puede cerrar la sesión de la app eufy en tu teléfono. Mucha gente crea una segunda cuenta de Eufy, comparte sus cámaras con ella desde la app eufy y usa esa cuenta aquí.',
            'Show password': 'Mostrar contraseña',
            'Hide password': 'Ocultar contraseña',
            'Appearance': 'Apariencia',
            'Match System': 'Igual que el sistema',
            'Light': 'Claro',
            'Dark': 'Oscuro',
            'Unchanged — paste a new address to replace it': 'Sin cambios: pega una dirección nueva para sustituirla',
            'Signed in as': 'Sesión iniciada como',
            'Using a P2P key you entered.': 'Usa una clave P2P que has introducido.',
            'Camera Hub finds the camera’s video stream on your home network.': 'Camera Hub encuentra el vídeo de la cámara en tu red doméstica.',
            'The recorder unlocked its login — reconnecting': 'El grabador ha desbloqueado el inicio de sesión: reconectando',
            'All cameras': 'Todas las cámaras',
            'Standard': 'Estándar',
            'Alternate': 'Alternativo',
            ' for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder’s own login.': ' para cualquier lugar, o ambos: Camera Hub elige lo que funcione y cambia solo. Usa el acceso propio del grabador.',
            'You have the latest version,': 'Tienes la versión más reciente,',
            'Connected to': 'Conectado a',
            'Restart to Install': 'Reiniciar para instalar',
            'Settings': 'Ajustes',
            'Settings…': 'Ajustes…',
            'Settings (⌘,)': 'Ajustes (⌘,)',
            'Settings (Ctrl+,)': 'Ajustes (Ctrl+,)',
            'Language': 'Idioma',
            'Done': 'Listo',
            'Choose how Camera Hub looks and which language it uses.': 'Elige el aspecto y el idioma de Camera Hub.',
            'New Subgroup…': 'Nuevo subgrupo…',
            'New Subgroup': 'Nuevo subgrupo',
            'New subgroup': 'Nuevo subgrupo',
            'Edit Subgroup…': 'Editar subgrupo…',
            'Edit Subgroup': 'Editar subgrupo',
            'Delete Subgroup…': 'Eliminar subgrupo…',
            'Move to Subgroup': 'Mover a un subgrupo',
            'No Subgroup': 'Sin subgrupo',
            'Move Up': 'Subir',
            'Move Down': 'Bajar',
            'Create': 'Crear',
            'Delete': 'Eliminar',
            'Hidden': 'Oculta',
            'Drag to reorder': 'Arrastra para reordenar',
            'None picked yet': 'Ninguna elegida',
            'Cameras in this subgroup': 'Cámaras de este subgrupo',
            'Drag cameras here, or click to choose them': 'Arrastra cámaras aquí o haz clic para elegirlas',
            'Moved out of the subgroup': 'Quitada del subgrupo',
            'A subgroup with this name already exists.': 'Ya existe un subgrupo con este nombre.',
            'Its cameras move back to the top of this page. Nothing changes on the cameras themselves.': 'Sus cámaras vuelven a la parte superior de esta página. Nada cambia en las propias cámaras.',
            'Camera systems': 'Sistemas de cámaras', Menu: 'Menú', 'App menu': 'Menú de la aplicación',
            'Hidden Cameras': 'Cámaras ocultas', 'Camera Events': 'Eventos de cámaras',
            'Camera Alerts': 'Alertas de cámaras', 'Camera events': 'Eventos de cámaras',
            'Camera alerts': 'Alertas de cámaras',
            'Events from the last 28 days, newest first.': 'Eventos de los últimos 28 días, del más reciente al más antiguo.',
            'Refresh events': 'Actualizar eventos', 'Loading camera events…': 'Cargando eventos de cámaras…',
            'No camera events in the last 28 days.': 'No hay eventos de cámaras en los últimos 28 días.',
            'Camera events could not be loaded.': 'No se pudieron cargar los eventos de cámaras.',
            'Add an event-capable camera system to see activity here.': 'Añade un sistema compatible para ver su actividad aquí.',
            'Recordings are stored on Eufy HomeBase and cannot be listed individually.': 'Las grabaciones se guardan en Eufy HomeBase y no se pueden mostrar individualmente.',
            'Person detected': 'Persona detectada', 'Vehicle detected': 'Vehículo detectado',
            'Motion detected': 'Movimiento detectado', 'Camera activity detected': 'Actividad de la cámara detectada',
            'New camera activity was recorded.': 'Se ha grabado nueva actividad de la cámara.',
            'Check for new camera activity every 15 minutes while Camera Hub is open.': 'Buscar actividad nueva cada 15 minutos mientras Camera Hub esté abierto.',
            'Enable desktop camera notifications': 'Activar notificaciones de cámaras en el escritorio',
            'Enable camera notifications': 'Activar notificaciones de cámaras',
            'New activity notifications are on.': 'Las notificaciones de actividad están activadas.',
            'Notifications are off.': 'Las notificaciones están desactivadas.',
            'Desktop notifications are unavailable on this system.': 'Las notificaciones de escritorio no están disponibles en este sistema.',
            'Add a camera system to manage alerts.': 'Añade un sistema de cámaras para gestionar las alertas.',
            'This camera system does not provide searchable cloud events.': 'Este sistema no proporciona eventos en la nube que se puedan consultar.',
            'Sign in with a Lorex account to enable cloud detections.': 'Inicia sesión con una cuenta de Lorex para activar las detecciones en la nube.',
            'Hide sidebar': 'Ocultar barra lateral', 'Show sidebar': 'Mostrar barra lateral',
            'Search cameras': 'Buscar cámaras', Search: 'Buscar', 'All Cameras': 'Todas las cámaras',
            Favorites: 'Favoritos', Systems: 'Sistemas', 'Add system': 'Añadir sistema',
            'Restart to Update': 'Reiniciar para actualizar', 'No cameras yet': 'Aún no hay cámaras',
            'Add camera': 'Añadir cámara',
            'Add Camera (⌘N)': 'Añadir cámara (⌘N)',
            'Add Camera (Ctrl+N)': 'Añadir cámara (Ctrl+N)',
            'Add Camera…': 'Añadir cámara…',
            'Add a Camera': 'Añadir una cámara',
            'Pick the app or recorder your camera uses.': 'Elige la app o la grabadora que usa tu cámara.',
            'New camera on a system you have': 'Cámara nueva en un sistema que ya tienes',
            'Connect a system': 'Conectar un sistema',
            'NVR or DVR recorder': 'Grabadora NVR o DVR',
            'HomeBase & cameras': 'HomeBase y cámaras',
            'Account or IP address': 'Cuenta o dirección IP',
            'Any RTSP address': 'Cualquier dirección RTSP',
            'Add Your First Camera': 'Añade tu primera cámara',
            'Check for a newer version of Camera Hub': 'Buscar una versión más reciente de Camera Hub',
            'Check for Updates': 'Buscar actualizaciones', 'Back to all cameras (Esc)': 'Volver a todas las cámaras (Esc)',
            'Back to grid': 'Volver a la cuadrícula', 'Switch camera': 'Cambiar cámara',
            'How this recorder connects': 'Cómo se conecta esta grabadora', Auto: 'Automático', Home: 'Casa',
            Remote: 'Remoto', 'Play All': 'Reproducir todo', Autoplay: 'Reproducción automática',
            'Autoplay cameras': 'Reproducir cámaras automáticamente', 'Grid layout': 'Diseño de cuadrícula',
            'Automatic layout': 'Diseño automático', 'One column': 'Una columna', 'Two columns': 'Dos columnas',
            'Three columns': 'Tres columnas', 'Four Columns': 'Cuatro columnas', 'Full screen': 'Pantalla completa',
            'Toggle full screen': 'Alternar pantalla completa', Cameras: 'Cámaras', 'No results': 'Sin resultados',
            'Every camera, one window.': 'Todas tus cámaras en una sola ventana.',
            'Bring your Lorex recorder, Eufy account and any RTSP camera together — live, side by side, at home or from anywhere.': 'Reúne tu grabadora Lorex, cuenta Eufy y cualquier cámara RTSP: en directo, una al lado de otra, en casa o desde cualquier lugar.',
            'Add Your First System': 'Añadir tu primer sistema', 'Camera settings': 'Ajustes de cámara',
            'Close (Esc)': 'Cerrar (Esc)', 'Close settings': 'Cerrar ajustes', 'Add a System': 'Añadir un sistema',
            'Choose how this camera system connects.': 'Elige cómo se conecta este sistema de cámaras.',
            'Lorex Recorder': 'Grabadora Lorex', 'NVR or DVR — on your home network, or from anywhere by Device ID': 'NVR o DVR: en tu red doméstica o desde cualquier lugar mediante el ID del dispositivo',
            'Eufy Account': 'Cuenta Eufy', 'Sign in with the account from the eufy Security app': 'Inicia sesión con la cuenta de la aplicación eufy Security',
            'Sign in with the YCC365 Plus app account — or add one camera by its IP address': 'Inicia sesión con tu cuenta de YCC365 Plus o añade una cámara mediante su dirección IP',
            'Sign in with the Cam720 app account to see its cameras from anywhere — or add one camera by its IP address': 'Inicia sesión con tu cuenta de Cam720 para ver las cámaras desde cualquier lugar o añade una mediante su dirección IP',
            'Sign in with the Arenti app account to see its cameras from anywhere — or add one camera by its IP address': 'Inicia sesión con tu cuenta de Arenti para ver las cámaras desde cualquier lugar o añade una mediante su dirección IP',
            'Other Camera': 'Otra cámara', 'Reolink, Amcrest, Hikvision, Tapo — anything with an RTSP address': 'Reolink, Amcrest, Hikvision, Tapo: cualquier cámara con una dirección RTSP',
            Cancel: 'Cancelar', 'Camera with an RTSP Address': 'Cámara con dirección RTSP',
            Name: 'Nombre', 'IP address': 'Dirección IP', Username: 'Nombre de usuario', Password: 'Contraseña',
            'home network': 'red doméstica', 'Device ID': 'ID del dispositivo', 'from anywhere': 'desde cualquier lugar',
            'HTTP port': 'Puerto HTTP', 'RTSP port': 'Puerto RTSP', Channels: 'Canales', 'Stream format': 'Formato de transmisión',
            'Lorex e-mail': 'Correo de Lorex', 'Lorex password': 'Contraseña de Lorex',
            'Lorex Home account': 'cuenta de Lorex Home', 'client name and key': 'nombre y clave de cliente',
            'Sign in with your Lorex Home account to watch by Device ID when you\'re away from home. Not needed for home viewing.': 'Inicia sesión con tu cuenta de Lorex Home para acceder mediante el ID del dispositivo cuando estés fuera de casa. No es necesario para verlo desde casa.',
            'Viewing a Lorex recorder away from home goes through Lorex\'s peer-to-peer cloud. Sign in with your': 'El acceso a una grabadora Lorex fuera de casa se realiza mediante la nube P2P de Lorex. Inicia sesión con tu',
            'and Camera Hub gets the cloud key for you — and refreshes it automatically when it expires. Your e-mail and password are stored encrypted on this computer and only used to sign in to Lorex.': ' y Camera Hub obtendrá la clave de la nube y la renovará automáticamente cuando caduque. El correo y la contraseña se guardan cifrados en este equipo y solo se usan para iniciar sesión en Lorex.',
            'If you’d rather not store your Lorex password, paste the P2P': 'Si prefieres no guardar la contraseña de Lorex, pega el P2P',
            'If you\'d rather not store your Lorex password, paste the P2P': 'Si prefieres no guardar la contraseña de Lorex, pega el P2P',
            'the Lorex app uses (see the README). Entered this way, the key won’t auto-refresh — you’ll re-enter it when it expires.': ' que usa la aplicación Lorex (consulta el README). Esta clave no se renovará automáticamente y tendrás que introducirla de nuevo cuando caduque.',
            'the Lorex app uses (see the README). Entered this way, the key won\'t auto-refresh — you\'ll re-enter it when it expires.': ' que usa la aplicación Lorex (consulta el README). Esta clave no se renovará automáticamente y tendrás que introducirla de nuevo cuando caduque.',
            'This build doesn\'t include the tunnel helper for your computer, so remote access can\'t be used here.': 'Esta versión no incluye el complemento de túnel necesario para este equipo, por lo que no se puede usar el acceso remoto.',
            'YCC365 Plus Account': 'Cuenta de YCC365 Plus', 'Arenti Account': 'Cuenta de Arenti', 'Cam720 Account': 'Cuenta de Cam720',
            'Standard (/cam/realmonitor)': 'Estándar (/cam/realmonitor)', 'Alternate (/Streaming/Channels)': 'Alternativo (/Streaming/Channels)',
            'Previous camera (←)': 'Cámara anterior (←)', 'Next camera (→)': 'Cámara siguiente (→)',
            'Previous camera': 'Cámara anterior', 'Next camera': 'Cámara siguiente',
            'Start every camera in this view': 'Iniciar todas las cámaras de esta vista',
            'Start cameras automatically when the app opens or you switch views': 'Iniciar las cámaras automáticamente al abrir la aplicación o cambiar de vista',
            'e.g. House DVR': 'p. ej., DVR de casa', 'e.g. Garage': 'p. ej., Garaje',
            'e.g. Cottage Cameras': 'p. ej., Cámaras de la casa de campo', 'e.g. Driveway': 'p. ej., Entrada',
            'e.g. Eufy cameras': 'p. ej., Cámaras Eufy',
            Camera: 'Cámara', OK: 'Aceptar',
            'Add the': 'Añade la', 'for home viewing, the': 'para verla desde casa, la',
            'for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder’s own login.': ' para acceder desde cualquier lugar, o ambas opciones: Camera Hub elegirá automáticamente la que funcione. Usa las credenciales de la grabadora.',
            'for anywhere, or both — Camera Hub picks whichever works and switches on its own. Use the recorder\'s own login.': ' para acceder desde cualquier lugar, o ambas opciones: Camera Hub elegirá automáticamente la que funcione. Usa las credenciales de la grabadora.',
            'Camera Hub finds the camera\'s video stream on your home network. The IP address is under the camera\'s settings in the app, or in your router.': 'Camera Hub busca la transmisión de vídeo de la cámara en tu red doméstica. La dirección IP está en los ajustes de la cámara o en el router.',
            'Paste the stream address from your camera\'s manual or app, including the login.': 'Pega la dirección de transmisión del manual o la aplicación de la cámara, incluidos los datos de inicio de sesión.',
            'Sign in with the account from the YCC365 Plus app to see its cameras from anywhere, through the YCC365 Plus cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Inicia sesión con tu cuenta de YCC365 Plus para acceder a las cámaras mediante su nube. El correo y la contraseña se guardan cifrados en este equipo y solo se usan para ese inicio de sesión.',
            'Sign in with the account from the Arenti app to see its cameras from anywhere, through the Arenti (Meari) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Inicia sesión con tu cuenta de Arenti para acceder a las cámaras mediante la nube de Arenti (Meari). El correo y la contraseña se guardan cifrados en este equipo y solo se usan para ese inicio de sesión.',
            'Sign in with the account from the Cam720 app to see its cameras from anywhere, through the Cam720 (JOOAN) cloud. Your e-mail and password are stored encrypted on this computer and only used to sign in to that cloud.': 'Inicia sesión con tu cuenta de Cam720 para acceder a las cámaras mediante la nube de Cam720 (JOOAN). El correo y la contraseña se guardan cifrados en este equipo y solo se usan para ese inicio de sesión.',
            'This build doesn’t include the tunnel helper for your computer, so remote access can’t be used here.': 'Esta versión no incluye el complemento de túnel necesario para este equipo, por lo que no se puede usar el acceso remoto.',
            'Reconnecting…': 'Reconectando…',
            'Can’t connect right now — tap Retry': 'No se puede conectar ahora: pulsa Reintentar',
            'Paused so the HD camera gets the full connection': 'En pausa para que la cámara HD tenga todo el ancho de banda',
            'Autoplay is off — tap to play': 'La reproducción automática está desactivada: pulsa para reproducir',
            'Battery camera — live view starts when you ask, to save battery': 'Cámara con batería: la vista en directo se inicia a petición para ahorrar batería',
            'Playback (recorded video)': 'Reproducción (vídeo grabado)',
            'Switch between the low-bandwidth and full-quality stream': 'Alternar entre la transmisión de bajo ancho de banda y la calidad completa',
            'Expand (double-click)': 'Ampliar (doble clic)', 'Streaming through the Lorex cloud': 'Transmitiendo mediante la nube de Lorex',
            'Streaming over your home network': 'Transmitiendo mediante la red doméstica',
            'On the recorder\'s QR sticker': 'En la etiqueta QR de la grabadora',
            'Enter an IP address to test the home connection.': 'Introduce una dirección IP para probar la conexión doméstica.',
            'Enter the camera\'s IP address.': 'Introduce la dirección IP de la cámara.',
            'Enter your Lorex e-mail and password to view from anywhere — or leave both blank.': 'Introduce el correo y la contraseña de Lorex para acceder desde cualquier lugar, o deja ambos campos en blanco.',
            'Stored encrypted on this computer and only used to sign in to Lorex.': 'Las credenciales se guardan cifradas en este equipo y solo se usan para iniciar sesión en Lorex.',
            'Use a P2P key instead…': 'Usar una clave P2P…', 'Save Key': 'Guardar clave',
            'Advanced — enter the P2P key manually': 'Avanzado: introducir la clave P2P manualmente',
            'Only to sign in again': 'Solo para volver a iniciar sesión', Email: 'Correo electrónico', Country: 'País',
            'Sign in with your Lorex Home account to watch by Device ID when you’re away from home. Not needed for home viewing.': 'Inicia sesión con tu cuenta de Lorex Home para acceder mediante el ID del dispositivo cuando estés fuera de casa. No es necesario para verlo desde casa.',
            'Often blank, or the one set in the app': 'Suele estar en blanco o ser la contraseña configurada en la aplicación',
            'Often blank, or the one set in the Cam720 app': 'Suele estar en blanco o ser la contraseña configurada en la aplicación Cam720',
            'Turn on ONVIF in the Arenti app; use that password': 'Activa ONVIF en la aplicación Arenti y usa esa contraseña',
            Remove: 'Eliminar',
            'Paste the stream address from your camera’s manual or app, including the login.': 'Pega la dirección de transmisión del manual o la aplicación de la cámara, incluidos los datos de inicio de sesión.',
            'Sign In to Eufy': 'Iniciar sesión en Eufy', 'Use the email and password from the eufy Security app.': 'Usa el correo y la contraseña de la aplicación eufy Security.',
            'United States': 'Estados Unidos', Canada: 'Canadá', 'United Kingdom': 'Reino Unido', Australia: 'Australia',
            'New Zealand': 'Nueva Zelanda', Ireland: 'Irlanda', Germany: 'Alemania', France: 'Francia',
            Spain: 'España', Italy: 'Italia', Netherlands: 'Países Bajos', Japan: 'Japón', Singapore: 'Singapur', 'Hong Kong': 'Hong Kong',
            Code: 'Código', 'Back to All Cameras': 'Volver a todas las cámaras', Expand: 'Ampliar',
            'Remove from Favorites': 'Quitar de favoritos', 'Add to Favorites': 'Añadir a favoritos',
            'Rename Camera…': 'Cambiar nombre de cámara…', 'High Definition': 'Alta definición',
            'Camera Settings…': 'Ajustes de cámara…', Reconnect: 'Reconectar', 'Rename…': 'Cambiar nombre…',
            'Edit…': 'Editar…', Connection: 'Conexión', Automatic: 'Automática', 'Home Network': 'Red doméstica',
            'Remote (Cloud)': 'Remota (nube)', 'Sign In Again…': 'Volver a iniciar sesión…', 'Show Cameras': 'Mostrar cámaras',
            More: 'Más opciones', 'Device name': 'Nombre del dispositivo', 'Camera name': 'Nombre de la cámara',
            'Check the spelling or try a different camera name.': 'Comprueba la ortografía o prueba con otro nombre de cámara.',
            'No Favorites Yet': 'Aún no hay favoritos',
            'Hover over a camera and click the star to keep it here — handy for the few you check most.': 'Pasa el cursor sobre una cámara y pulsa la estrella para guardarla aquí; es práctico para las que consultas más.',
            'No Cameras': 'No hay cámaras', 'This system has no cameras to show yet.': 'Este sistema aún no tiene cámaras que mostrar.',
            Live: 'En directo', 'Not connected': 'Sin conexión', 'Connecting…': 'Conectando…',
            'Connecting automatically': 'Conectando automáticamente', 'Using your home network': 'Usando tu red doméstica',
            'Using the Lorex cloud': 'Usando la nube de Lorex', 'Cameras will play automatically': 'Las cámaras se reproducirán automáticamente',
            'Cameras will wait until you tap play': 'Las cámaras esperarán a que pulses reproducir',
            'Edit Recorder': 'Editar grabadora', 'Edit Camera': 'Editar cámara', Save: 'Guardar',
            'Add Recorder': 'Añadir grabadora', 'Add Camera': 'Añadir cámara', Back: 'Atrás',
            Unchanged: 'Sin cambios', Change: 'Cambiar', 'Sign in instead': 'Iniciar sesión en su lugar',
            'Update Sign-In': 'Actualizar inicio de sesión', 'Sign In': 'Iniciar sesión', Verify: 'Verificar',
            'Verification code': 'Código de verificación', Characters: 'Caracteres',
            'Eufy sent a verification code to your email. Enter it here.': 'Eufy envió un código de verificación a tu correo. Introdúcelo aquí.',
            'Eufy wants to confirm you’re a person. Type the characters in the picture.': 'Eufy necesita confirmar que eres una persona. Escribe los caracteres de la imagen.',
            Retry: 'Reintentar', Playback: 'Reproducción', Recordings: 'Grabaciones', 'Go Live': 'Ver en directo',
            'Return to live view': 'Volver a la vista en directo', 'Play recordings from': 'Reproducir grabaciones desde',
            Play: 'Reproducir', 'Close recordings': 'Cerrar grabaciones', 'Close playback bar': 'Cerrar barra de reproducción',
            'Loading recordings…': 'Cargando grabaciones…', 'No recordings in the last 7 days': 'No hay grabaciones en los últimos 7 días',
            'Add a camera by IP address instead…': 'Añadir una cámara mediante su dirección IP…', 'Find & Add': 'Buscar y añadir',
            Advanced: 'Avanzado', 'View from anywhere': 'Ver desde cualquier lugar', 'Test Connection': 'Probar conexión',
            'Lorex Remote Access': 'Acceso remoto de Lorex', 'Up to date': 'Actualizado', 'Update ready': 'Actualización lista',
            'Checking…': 'Comprobando…', 'Downloading…': 'Descargando…', 'Not available': 'No disponible',
            'Couldn’t check': 'No se pudo comprobar',
            'Add a system': 'Añadir un sistema', 'Search cameras  (or /)': 'Buscar cámaras (o /)',
            'Jump to a system': 'Ir a un sistema', 'Show or hide the sidebar': 'Mostrar u ocultar la barra lateral',
            'Expand a camera': 'Ampliar una cámara', 'Previous / next camera while expanded': 'Cámara anterior/siguiente al ampliar',
            'Back to the grid': 'Volver a la cuadrícula', 'Hide Camera Hub': 'Ocultar Camera Hub',
            'Quit Camera Hub': 'Salir de Camera Hub', 'About Camera Hub': 'Acerca de Camera Hub',
            'Camera Hub is up to date': 'Camera Hub está actualizado', 'Couldn’t check for updates': 'No se pudieron buscar actualizaciones',
            'Updates aren’t available': 'Las actualizaciones no están disponibles',
            'This copy of Camera Hub isn’t set up to update itself (development builds never are).': 'Esta versión de Camera Hub no está configurada para actualizarse automáticamente (las versiones de desarrollo nunca lo están).',
            'Couldn’t install the update': 'No se pudo instalar la actualización',
            'Enter both your Lorex e-mail and password to view from anywhere — or leave both blank.': 'Introduce el correo y la contraseña de Lorex para acceder desde cualquier lugar, o deja ambos campos en blanco.',
            'Signed in to Lorex — remote viewing is on': 'Sesión iniciada en Lorex: el acceso remoto está activado',
            'Signed in to Lorex — remote access is on': 'Sesión iniciada en Lorex: el acceso remoto está activado',
            'Remove the Lorex remote-access key?': '¿Eliminar la clave de acceso remoto de Lorex?',
            'Recorders will only be reachable on your home network until a key is added again.': 'Solo se podrá acceder a las grabadoras desde la red doméstica hasta que se añada otra clave.',
            'Remote access removed': 'Acceso remoto eliminado', 'Remote-access key saved': 'Clave de acceso remoto guardada',
            'Enter your Lorex e-mail.': 'Introduce el correo de Lorex.', 'Enter your Lorex password.': 'Introduce la contraseña de Lorex.',
            'Enter the client key.': 'Introduce la clave de cliente.', 'Enter the code.': 'Introduce el código.',
            'Enter a name.': 'Introduce un nombre.', 'Enter your Eufy email and password.': 'Introduce el correo y la contraseña de Eufy.',
            'Eufy sign-in failed.': 'No se pudo iniciar sesión en Eufy.', 'Signed in to Eufy': 'Sesión iniciada en Eufy',
            'No cameras that support live view were found on this account.': 'No se encontraron cámaras compatibles con la vista en directo en esta cuenta.',
            'Sign in again': 'Volver a iniciar sesión', 'Click to sign in to Eufy again': 'Haz clic para volver a iniciar sesión en Eufy',
            'Connecting to Eufy…': 'Conectando a Eufy…', 'The recorder rejected this password': 'La grabadora rechazó esta contraseña',
            Firmware: 'Firmware', 'Check for Updates…': 'Buscar actualizaciones…',
            'Downloading Update…': 'Descargando actualización…',
            'This copy of Camera Hub can’t update itself (development builds never do).': 'Esta versión de Camera Hub no puede actualizarse automáticamente (las versiones de desarrollo no lo hacen).',
            'Reconnecting all cameras': 'Reconectando todas las cámaras', 'No Results': 'Sin resultados',
            'CAMERA CONTROLS': 'CONTROLES DE LA CÁMARA', 'Pan & tilt': 'Movimiento e inclinación',
            'Camera actions': 'Acciones de la cámara', 'Tap a direction to adjust the view.': 'Pulsa una dirección para ajustar la vista.',
            'Control supported camera features.': 'Controla las funciones compatibles de la cámara.',
            'Pan and tilt': 'Movimiento e inclinación', 'Tilt up': 'Inclinar hacia arriba', 'Tilt down': 'Inclinar hacia abajo',
            'Pan left': 'Mover a la izquierda', 'Pan right': 'Mover a la derecha', 'Rotate 360°': 'Girar 360°',
            'Tap an arrow to move the camera in that direction.': 'Pulsa una flecha para mover la cámara en esa dirección.',
            'QUICK ACCESS': 'ACCESO RÁPIDO', Presets: 'Preajustes', 'Go to saved position': 'Ir a la posición guardada',
            Spotlight: 'Foco', 'Sound Siren': 'Activar sirena', 'Siren Off': 'Apagar sirena',
            'Lights & siren': 'Luces y sirena', Recalibrate: 'Recalibrar', 'Stop Siren': 'Detener sirena',
            'Base Alarm': 'Alarma de la estación', 'Stop Alarm': 'Detener alarma', 'More controls': 'Más controles',
            'Loading settings…': 'Cargando ajustes…', 'This camera didn’t report any settings.': 'Esta cámara no proporcionó ajustes.',
            Controls: 'Controles', 'Security mode': 'Modo de seguridad', Status: 'Estado', Detection: 'Detección',
            Video: 'Vídeo', Audio: 'Audio', Notifications: 'Notificaciones', Recording: 'Grabación',
            Power: 'Energía', 'Other settings': 'Otros ajustes', About: 'Acerca de',
            'Base station': 'Estación base', Recorder: 'Grabadora', On: 'Activado', Off: 'Desactivado',
            'Keyboard Shortcuts': 'Atajos de teclado',
            'Lorex Remote Access…': 'Acceso remoto de Lorex…', 'Find…': 'Buscar…',
            File: 'Archivo', Edit: 'Editar', View: 'Ver', Window: 'Ventana', Help: 'Ayuda',
            'No Systems': 'No hay sistemas', Layout: 'Diseño', 'Toggle Sidebar': 'Mostrar u ocultar barra lateral',
            'Show/Hide Sidebar': 'Mostrar/ocultar barra lateral', 'Play All Cameras': 'Reproducir todas las cámaras',
            'Turn Autoplay On/Off': 'Activar/desactivar reproducción automática',
            'Reconnect All Cameras': 'Reconectar todas las cámaras', 'Keep Display Awake': 'Mantener la pantalla activa',
            Maximize: 'Maximizar', Exit: 'Salir',
            'Hold to talk': 'Mantén pulsado para hablar', 'Talking… release to stop': 'Hablando… suelta para detener',
            'Play a sound through the camera…': 'Reproducir un sonido en la cámara…', 'Play a sound through the camera': 'Reproducir un sonido en la cámara',
            'Choose Sound File…': 'Elegir archivo de sonido…', 'Clear Recent Sounds': 'Borrar sonidos recientes',
            'That sound file was moved or deleted.': 'Ese archivo de sonido se ha movido o eliminado.', 'All files': 'Todos los archivos',
            Sounds: 'Sonidos', 'Close sounds': 'Cerrar sonidos', 'Built-in': 'Integrados', Recent: 'Recientes', 'No saved sounds': 'No hay sonidos guardados',
            'Restore Default Sounds': 'Restaurar sonidos predeterminados', 'Dog Barking': 'Perro ladrando', 'Dog Growling': 'Perro gruñendo',
            Alarm: 'Alarma', 'Police Siren': 'Sirena de policía', Doorbell: 'Timbre',
        },
    };
    function resolveLocale(locale = '') {
        const tag = String(locale).replace(/_/g, '-').toLowerCase();
        if (tag.startsWith('zh'))
            return /-(tw|hk|mo|hant)(-|$)/.test(tag) ? 'zh-Hant' : 'zh-Hans';
        if (tag.startsWith('fr'))
            return 'fr';
        if (tag.startsWith('es'))
            return 'es';
        return 'en';
    }
    const COLUMN = { 'zh-Hant': 1, 'zh-Hans': 2, es: 3, fr: 4 };
    const plain = (text) => text.replace(/[’‘]/g, "'");
    function compile(rows) {
        const exact = new Map();
        const patterns = [];
        for (const row of rows) {
            if (!/\{=?\d\}/.test(row[0])) {
                exact.set(plain(row[0]), row);
                continue;
            }
            const slots = [];
            let before = '';
            const source = row[0]
                .split(/(\{=?\d\})/)
                .map((part) => {
                const slot = /^\{(=?)(\d)\}$/.exec(part);
                if (!slot) {
                    before = part;
                    return part.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&').replace(/['’‘]/g, "['’‘]");
                }
                slots.push({ index: slot[2], nested: !!slot[1] });
                return slot[1] || before.endsWith('“') ? '(.+?)' : '((?:(?! · |: |[.?!…] [A-Z“]).)+?)';
            })
                .join('');
            patterns.push({ row, slots, regex: new RegExp(`^${source}$`), weight: row[0].replace(/\{=?\d\}/g, '').length });
        }
        patterns.sort((a, b) => b.weight - a.weight);
        return { exact, patterns };
    }
    const general = compile(translations.text);
    const deviceOnly = compile(translations.device);
    const lookUpExact = ({ exact }, value, locale) => exact.get(plain(value))?.[COLUMN[locale]];
    function lookUpPattern({ patterns }, value, locale, options) {
        for (const { row: found, slots, regex } of patterns) {
            const match = regex.exec(value);
            if (!match)
                continue;
            const values = {};
            slots.forEach((slot, i) => {
                values[slot.index] = slot.nested ? translate(match[i + 1], locale, options) : match[i + 1];
            });
            return found[COLUMN[locale]].replace(/\{=?(\d)\}/g, (_all, index) => values[index]);
        }
        return null;
    }
    function bySentence(value, locale, options, needAll) {
        const parts = value.split(/(?<=[.?!…)])\s+(?=[A-Z“(])/);
        if (parts.length < 2)
            return null;
        const done = parts.map((part) => translate(part, locale, options));
        const same = done.filter((part, i) => part === parts[i]).length;
        if (same === parts.length || (needAll && same))
            return null;
        return done.join(locale.startsWith('zh') ? '' : ' ');
    }
    function byPiece(value, locale, options) {
        const parts = value.split(' · ');
        return parts.length > 1 ? parts.map((part) => translate(part, locale, options)).join(' · ') : value;
    }
    function translate(value, locale = 'en', options = {}) {
        if (!COLUMN[locale] || !value)
            return value;
        if (value === '.' && locale.startsWith('zh'))
            return '。';
        const text = wording(value, locale, options);
        if (locale !== 'fr' || text === value)
            return text;
        return text.replace(/« /g, '«\u00a0').replace(/ (?=[»:;?!%])/g, '\u00a0').replace(/(\d) (?=(?:cm|GHz|min|s|jours?|minutes?)\b)/g, '$1\u00a0');
    }
    function wording(value, locale, options) {
        const tables = options.device ? [deviceOnly, general] : [general];
        for (const find of [lookUpExact, lookUpPattern]) {
            for (const table of tables) {
                const found = find(table, value, locale, options);
                if (found)
                    return found;
            }
        }
        const sentences = bySentence(value, locale, options, true);
        if (sentences)
            return sentences;
        const older = translateOlder(value, locale);
        if (older !== value)
            return older;
        return bySentence(value, locale, options, false) || byPiece(value, locale, options);
    }
    function translateOlder(value, locale) {
        if (additional[locale]?.[value])
            return additional[locale][value];
        const table = locale === 'zh-Hant' ? traditional : simplify;
        const source = reverse[locale]?.[value] || value;
        const zh = locale.startsWith('zh');
        if (zh && table[source])
            return table[source];
        let sg = /^Subgroup (\d+)$/.exec(source);
        if (sg)
            return { fr: `Sous-groupe ${sg[1]}`, es: `Subgrupo ${sg[1]}`, 'zh-Hans': `子分组 ${sg[1]}`, 'zh-Hant': `子群組 ${sg[1]}` }[locale] || source;
        sg = /^(\d+) cameras? picked$/.exec(source);
        if (sg)
            return { fr: `${sg[1]} ${sg[1] === '1' ? 'sélectionnée' : 'sélectionnées'}`, es: `${sg[1]} ${sg[1] === '1' ? 'elegida' : 'elegidas'}`, 'zh-Hans': `已选 ${sg[1]} 台`, 'zh-Hant': `已選 ${sg[1]} 台` }[locale] || source;
        sg = /^Choose cameras from (.+), then drag them into the order you want\.$/.exec(source);
        if (sg)
            return { fr: `Choisissez des caméras de ${sg[1]}, puis faites-les glisser dans l’ordre voulu.`, es: `Elige cámaras de ${sg[1]} y arrástralas al orden que prefieras.`, 'zh-Hans': `从“${sg[1]}”中选择摄像机，然后拖移调整顺序。`, 'zh-Hant': `從「${sg[1]}」中選擇攝影機，再拖移調整順序。` }[locale] || source;
        sg = /^Delete the subgroup “(.+)”\?$/.exec(source);
        if (sg)
            return { fr: `Supprimer le sous-groupe « ${sg[1]} » ?`, es: `¿Eliminar el subgrupo «${sg[1]}»?`, 'zh-Hans': `要删除子分组“${sg[1]}”吗？`, 'zh-Hant': `要刪除子群組「${sg[1]}」嗎？` }[locale] || source;
        sg = /^(Moved to|Deleted|In) “(.+)”$/.exec(source);
        if (sg) {
            const words = { 'Moved to': { fr: 'Déplacée vers', es: 'Movida a', 'zh-Hans': '已移到', 'zh-Hant': '已移至' }, Deleted: { fr: 'Supprimé', es: 'Eliminado', 'zh-Hans': '已删除', 'zh-Hant': '已刪除' }, In: { fr: 'Dans', es: 'En', 'zh-Hans': '位于', 'zh-Hant': '位於' } }[sg[1]];
            if (words[locale])
                return locale.startsWith('zh') ? `${words[locale]}「${sg[2]}」` : `${words[locale]} « ${sg[2]} »`;
        }
        const isCount = /^(?:(?:\d+ (?:cameras?|systems?|live|paused|connecting)|connecting|paused|live|Connecting…)(?:, | · |$))+$/.test(source);
        const position = /^(\d+) of (\d+)$/.exec(source);
        if (position)
            return zh ? `${position[1]} / ${position[2]}` : `${position[1]} ${locale === 'fr' ? 'sur' : 'de'} ${position[2]}`;
        let m = /^(Added|Saved|Removed) “(.+)” — (.+)$/.exec(source);
        if (m) {
            const verb = {
                fr: { Added: 'Ajouté', Saved: 'Enregistré', Removed: 'Supprimé' },
                es: { Added: 'Añadido', Saved: 'Guardado', Removed: 'Eliminado' },
                'zh-Hans': { Added: '已添加', Saved: '已保存', Removed: '已移除' },
                'zh-Hant': { Added: '已加入', Saved: '已儲存', Removed: '已移除' },
            }[locale][m[1]];
            return `${verb}「${m[2]}」— ${translate(m[3], locale)}`;
        }
        m = /^You have the latest version, (.+)\.$/.exec(source);
        if (m) {
            if (locale === 'fr')
                return `Vous disposez de la dernière version, ${m[1]}.`;
            if (locale === 'es')
                return `Tienes la versión más reciente, ${m[1]}.`;
            return `${locale === 'zh-Hant' ? '您使用的是最新版本：' : '您使用的是最新版本：'}${m[1]}`;
        }
        m = /^Playing “(.+)” — click to stop$/.exec(source);
        if (m)
            return { fr: `Lecture de « ${m[1]} » — cliquez pour arrêter`, es: `Reproduciendo «${m[1]}» — haz clic para detener`, 'zh-Hans': `正在播放“${m[1]}”— 点击即停止`, 'zh-Hant': `正在播放「${m[1]}」— 按一下即停止` }[locale];
        m = /^Playing “(.+)” through the camera$/.exec(source);
        if (m)
            return { fr: `Lecture de « ${m[1]} » sur la caméra`, es: `Reproduciendo «${m[1]}» en la cámara`, 'zh-Hans': `正在通过摄像机播放“${m[1]}”`, 'zh-Hant': `正在透過攝影機播放「${m[1]}」` }[locale];
        m = /^Play “(.+)” through the camera$/.exec(source);
        if (m) {
            const n = translate(m[1], locale);
            return { fr: `Lire « ${n} » sur la caméra`, es: `Reproducir «${n}» en la cámara`, 'zh-Hans': `通过摄像机播放“${n}”`, 'zh-Hant': `透過攝影機播放「${n}」` }[locale];
        }
        m = /^Remove “(.+)”$/.exec(source);
        if (m) {
            const n = translate(m[1], locale);
            return { fr: `Retirer « ${n} »`, es: `Quitar «${n}»`, 'zh-Hans': `移除“${n}”`, 'zh-Hant': `移除「${n}」` }[locale];
        }
        m = /^Camera (\d+)$/.exec(source);
        if (m)
            return `${{ fr: 'Caméra', es: 'Cámara', 'zh-Hans': '摄像机', 'zh-Hant': '攝影機' }[locale]} ${m[1]}`;
        m = /^(\d+) cameras?$/.exec(source);
        if (m && locale.startsWith('zh'))
            return `${m[1]} ${locale === 'zh-Hant' ? '台攝影機' : '台摄像机'}`;
        m = /^(\d+) systems?$/.exec(source);
        if (m && zh)
            return `${m[1]} ${locale === 'zh-Hant' ? '個系統' : '个系统'}`;
        m = /^(\d+) live$/.exec(source);
        if (m && zh)
            return `${m[1]} ${locale === 'zh-Hant' ? '路直播' : '路直播'}`;
        m = /^All (\d+) cameras live$/.exec(source);
        if (m && zh)
            return `${locale === 'zh-Hant' ? '全部 ' : '全部'}${m[1]} 台${locale === 'zh-Hant' ? '攝影機' : '摄像机'}直播中`;
        m = /^(\d+) of (\d+) live$/.exec(source);
        if (m && zh)
            return `${m[1]} / ${m[2]} ${locale === 'zh-Hant' ? '路直播' : '路直播'}`;
        m = /^No Results for “(.+)”$/.exec(source);
        if (m && zh)
            return `${locale === 'zh-Hant' ? '找不到「' : '没有找到“'}${m[1]}${locale === 'zh-Hant' ? '」' : '”'}`;
        m = /^(Added|Saved|Removed) “(.+)”$/.exec(source);
        if (m && zh) {
            const verb = { Added: ['已添加', '已加入'], Saved: ['已保存', '已儲存'], Removed: ['已移除', '已移除'] }[m[1]];
            return `${locale === 'zh-Hant' ? verb[1] : verb[0]}「${m[2]}」`;
        }
        if (locale === 'fr' || locale === 'es') {
            const cameraUnit = locale === 'fr' ? 'caméra' : 'cámara';
            const pluralCameraUnit = locale === 'fr' ? 'caméras' : 'cámaras';
            m = /^All (\d+) cameras live$/.exec(source);
            if (m)
                return locale === 'fr' ? `Les ${m[1]} caméras en direct` : `Las ${m[1]} cámaras en directo`;
            m = /^(\d+) of (\d+) live$/.exec(source);
            if (m)
                return locale === 'fr' ? `${m[1]} sur ${m[2]} en direct` : `${m[1]} de ${m[2]} en directo`;
            let localized = source.replace(/\b(\d+) cameras?\b/g, (_match, count) => `${count} ${Number(count) === 1 ? cameraUnit : pluralCameraUnit}`);
            localized = localized.replace(/\b(\d+) systems?\b/g, (_match, count) => `${count} ${locale === 'fr' ? (Number(count) === 1 ? 'système' : 'systèmes') : (Number(count) === 1 ? 'sistema' : 'sistemas')}`);
            localized = localized.replace(/\bConnecting…/g, locale === 'fr' ? 'Connexion…' : 'Conectando…');
            localized = localized.replace(/\bconnecting\b/g, locale === 'fr' ? 'connexion' : 'conectando');
            localized = localized.replace(/\blive\b/g, locale === 'fr' ? 'en direct' : 'en directo');
            localized = localized.replace(/\bpaused\b/g, locale === 'fr' ? 'en pause' : 'en pausa');
            if (isCount && localized !== source)
                return localized;
            m = /^Show only (.+)$/.exec(source);
            if (m)
                return `${locale === 'fr' ? 'Afficher uniquement' : 'Mostrar solo'} ${m[1]}`;
            m = /^More options for (.+)$/.exec(source);
            if (m)
                return `${locale === 'fr' ? 'Plus d’options pour' : 'Más opciones para'} ${m[1]}`;
            m = /^Remove “(.+)”…$/.exec(source);
            if (m)
                return `${locale === 'fr' ? 'Supprimer' : 'Eliminar'} « ${m[1]} »…`;
            m = /^Remove “(.+)”\?$/.exec(source);
            if (m)
                return `${locale === 'fr' ? 'Supprimer' : 'Eliminar'} « ${m[1]} » ?`;
            m = /^No Results for “(.+)”$/.exec(source);
            if (m)
                return `${locale === 'fr' ? 'Aucun résultat pour « ' : 'No hay resultados para « '}${m[1]} »`;
            m = /^(Added|Saved|Removed) “(.+)”$/.exec(source);
            if (m) {
                const verb = { Added: ['Ajouté', 'Añadido'], Saved: ['Enregistré', 'Guardado'], Removed: ['Supprimé', 'Eliminado'] }[m[1]];
                return `${locale === 'fr' ? verb[0] : verb[1]} « ${m[2]} »`;
            }
        }
        if (locale === 'zh-Hans' || locale === 'zh-Hant') {
            const cameraUnit = locale === 'zh-Hant' ? '台攝影機' : '台摄像机';
            let localized = source.replace(/\b(\d+) cameras?\b/g, (_match, count) => `${count} ${cameraUnit}`);
            localized = localized.replace(/\b(\d+) systems?\b/g, (_match, count) => `${count} ${locale === 'zh-Hant' ? '個系統' : '个系统'}`);
            localized = localized.replace(/\b(\d+) live\b/g, (_match, count) => `${count} 路直播`);
            localized = localized.replace(/\bconnecting\b/g, locale === 'zh-Hant' ? '連線中' : '连接中');
            localized = localized.replace(/\bpaused\b/g, locale === 'zh-Hant' ? '已暫停' : '已暂停');
            if (isCount && localized !== source)
                return localized;
            m = /^Show only (.+)$/.exec(source);
            if (m)
                return `${locale === 'zh-Hant' ? '僅顯示' : '仅显示'} ${m[1]}`;
            m = /^More options for (.+)$/.exec(source);
            if (m)
                return `${locale === 'zh-Hant' ? '更多選項：' : '更多选项：'}${m[1]}`;
            m = /^Remove “(.+)”…$/.exec(source);
            if (m)
                return `${locale === 'zh-Hant' ? '移除「' : '移除“'}${m[1]}${locale === 'zh-Hant' ? '」…' : '”…'}`;
            m = /^Remove “(.+)”\?$/.exec(source);
            if (m)
                return `${locale === 'zh-Hant' ? '要移除「' : '要移除“'}${m[1]}${locale === 'zh-Hant' ? '」嗎？' : '”吗？'}`;
            m = /^(Added|Saved|Removed) “(.+)” — (.+)$/.exec(source);
            if (m) {
                const verb = { Added: ['已添加', '已加入'], Saved: ['已保存', '已儲存'], Removed: ['已移除', '已移除'] }[m[1]];
                return `${locale === 'zh-Hant' ? verb[1] : verb[0]}「${m[2]}」— ${translate(m[3], locale)}`;
            }
        }
        return source;
    }
    return { resolveLocale, translate };
});
