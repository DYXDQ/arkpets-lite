const storage = storages.create("arkpets_lite_config");
const CONFIG_VERSION = 7;

const DEFAULT_CONFIG = {
    config_version: CONFIG_VERSION,
    character_asset: "Ptilopsis/3",
    character_label: "白面鸮 (yun#4)",

    behavior_allow_walk: true,
    behavior_allow_sit: true,
    behavior_allow_sleep: true,
    behavior_allow_special: true,
    behavior_ai_activation: 4,
    behavior_walk_speed: 30,
    behavior_allow_interact: true,
    behavior_direction_switching: 0,

    display_scale: 1.0,
    window_width: 200,
    window_height: 220,
    fullscreen_render: false,
    // 双层模式下触摸判定窗口的尺寸比例(相对于角色窗口)与相对角色的偏移(像素)
    hit_area_ratio: 0.7,
    hit_area_offset_x: 0,
    hit_area_offset_y: 0,
    // 双层模式下触控窗口是否置于渲染窗口之上
    //  true  - 触控窗口在上（默认）；false - 渲染窗口在上，画面不再被上层透明窗口压薄
    hit_window_on_top: true,
    // 无障碍覆盖层(TYPE_ACCESSIBILITY_OVERLAY)：绕开 Android12+ 对不可触摸悬浮窗的 0.8 不透明度限制
    a11y_overlay: false,
    position_x: null,
    position_y: null,
    initial_position_x: -1,
    initial_position_y: -1,
    opacity: 1.0,

    render_animation_mixture: 0.3,

    network_proxy: "",
    download_source: "GHProxy"
};

function loadConfig() {
    const oldVersion = storage.get("config_version");
    if (oldVersion === undefined || oldVersion === null) {
        // 首次运行：写入默认值
        saveConfig(DEFAULT_CONFIG);
        return Object.assign({}, DEFAULT_CONFIG);
    }
    if (oldVersion !== CONFIG_VERSION) {
        // 版本变化：保留用户已有的设置，新增的键在下面自动补默认值；
        // 已从 DEFAULT_CONFIG 删除的旧键不会被读取，无需清空存储
        storage.put("config_version", CONFIG_VERSION);
    }
    var keys = Object.keys(DEFAULT_CONFIG);
    var config = {};
    // 注意：Rhino 里循环体内的 const 只会赋值一次，后续迭代 key 永远是第一个键，这里必须用 var
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var stored = storage.get(key);
        if (stored !== undefined && stored !== null) {
            config[key] = stored;
        } else {
            config[key] = DEFAULT_CONFIG[key];
        }
    }
    return config;
}

function saveConfig(config) {
    var keys = Object.keys(config);
    for (var i = 0; i < keys.length; i++) {
        storage.put(keys[i], config[keys[i]]);
    }
    // 自动保存为当前角色的个人配置
    if (config.character_asset) {
        saveProfile(config.character_asset, config);
    }
}

function getProfilePath(characterAsset) {
    return files.join(files.cwd(), "res", characterAsset, "profile.json");
}

// 个人配置存为模型文件夹下的 profile.json，便于随模型迁移/清理
function saveProfile(characterAsset, cfg) {
    try {
        var dir = files.join(files.cwd(), "res", characterAsset);
        if (!files.exists(dir)) files.createWithDirs(dir + "/");
        files.write(files.join(dir, "profile.json"), JSON.stringify(cfg));
    } catch(e) {
        log("saveProfile 失败: " + e);
    }
}

function loadProfile(characterAsset) {
    try {
        var path = getProfilePath(characterAsset);
        if (!files.exists(path)) return null;
        return JSON.parse(files.read(path));
    } catch(e) {
        return null;
    }
}

function resetConfig() {
    storage.clear();
    return Object.assign({}, DEFAULT_CONFIG);
}

function getCharacterAssetPath(characterAsset) {
    return files.join(files.cwd(), "res", characterAsset);
}

function getCharacterFiles(characterAsset) {
    const dir = getCharacterAssetPath(characterAsset);
    if (!files.exists(dir)) return null;
    let files_list;
    try { files_list = files.listDir(dir) || []; }
    catch(e) { return null; }
    const s = files_list.find(function(f) { return f.endsWith(".skel"); });
    const a = files_list.find(function(f) { return f.endsWith(".atlas"); });
    const p = files_list.find(function(f) { return f.endsWith(".png"); });
    if (!s || !a || !p) return null;
    return { skel: s, atlas: a, png: p };
}

module.exports = {
    loadConfig: loadConfig,
    saveConfig: saveConfig,
    resetConfig: resetConfig,
    getCharacterAssetPath: getCharacterAssetPath,
    getCharacterFiles: getCharacterFiles,
    saveProfile: saveProfile,
    loadProfile: loadProfile,
    DEFAULT_CONFIG: DEFAULT_CONFIG
};
