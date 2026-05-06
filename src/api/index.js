/**
 * API 请求封装层
 * 对接 NestJS 后端：http://localhost:3000/api
 * Phase 2: 完整API对接（Token拦截 + 注册 + 作品系统 + 发现页）
 */

// ========== 配置 ==========
const BASE_URL = "http://localhost:3000/api";

// ========== Token 管理 ==========
const getToken = () => uni.getStorageSync("token") || "";
const getUserInfo = () => {
  try {
    const info = uni.getStorageSync("userInfo");
    return typeof info === "string" ? JSON.parse(info) : info || null;
  } catch {
    return null;
  }
};

// ========== 通用请求封装 ==========
const request = (url, method = "GET", data = {}) => {
  return new Promise((resolve, reject) => {
    const token = getToken();
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success: (res) => {
        if (res.statusCode === 401) {
          uni.removeStorageSync("token");
          uni.removeStorageSync("userInfo");
          uni.showToast({ title: "登录已过期，请重新登录", icon: "none" });
          setTimeout(() => {
            uni.navigateTo({ url: "/pages/login/login" });
          }, 1500);
          reject({ code: 401, message: "登录已过期" });
          return;
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(res.data || { code: res.statusCode, message: "请求失败" });
        }
      },
      fail: (err) => {
        console.error("网络请求失败:", err);
        reject({ code: -1, message: "网络连接失败，请检查后端服务是否启动" });
      },
    });
  });
};

// ========== 文件上传封装 ==========
const uploadFile = (url, filePath, name = "file", formData = {}) => {
  return new Promise((resolve, reject) => {
    const token = getToken();
    uni.uploadFile({
      url: `${BASE_URL}${url}`,
      filePath,
      name,
      formData,
      header: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success: (res) => {
        if (res.statusCode === 401) {
          uni.removeStorageSync("token");
          uni.removeStorageSync("userInfo");
          reject({ code: 401, message: "登录已过期" });
          return;
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const data = JSON.parse(res.data);
          resolve(data);
        } else {
          try {
            const data = JSON.parse(res.data);
            reject(data);
          } catch {
            reject({ code: res.statusCode, message: "上传失败" });
          }
        }
      },
      fail: (err) => {
        console.error("文件上传失败:", err);
        reject({ code: -1, message: "文件上传失败" });
      },
    });
  });
};

// ========== Auth 认证接口 ==========

/** 用户登录 */
export const login = (username, password) => {
  return request("/auth/login", "POST", { username, password });
};

/** 用户注册 */
export const register = (username, password, nickname) => {
  return request("/auth/register", "POST", { username, password, nickname });
};

/** 获取当前用户信息 */
export const getMe = () => {
  return request("/auth/me");
};

// ========== AI 生成接口 ==========

/**
 * AI 媒体生成（图像/音乐）
 * @param {Object} data - { type, style, prompt?, referImage? }
 */
export const generateMedia = (data) => {
  if (data.type === "image" && data.referImage) {
    return uploadFile("/media/generate", data.referImage, "referImage", {
      type: data.type,
      style: data.style,
      prompt: data.prompt || "",
    });
  }
  return request("/media/generate", "POST", {
    type: data.type,
    style: data.style,
    prompt: data.prompt || "",
  });
};

/**
 * 获取生成历史
 * @param {Number} page
 * @param {Number} limit
 * @param {String} userId - 可选，按用户筛选
 */
export const getMediaHistory = (page = 1, limit = 20, userId) => {
  let url = `/media/history?page=${page}&limit=${limit}`;
  if (userId) url += `&userId=${userId}`;
  return request(url);
};

/**
 * 获取作品详情
 * @param {String} id - 作品ID
 */
export const getMediaDetail = (id) => {
  return request(`/media/detail/${id}`);
};

/**
 * 获取相关推荐
 * @param {String} id - 作品ID
 * @param {Number} limit
 */
export const getRelatedWorks = (id, limit = 6) => {
  return request(`/media/related/${id}?limit=${limit}`);
};

/**
 * 删除作品
 * @param {String} id - 作品ID
 */
export const deleteMedia = (id) => {
  return request(`/media/${id}`, "DELETE");
};

/**
 * 获取用户作品统计
 */
export const getUserStats = () => {
  return request("/media/stats");
};

// ========== 发现页接口 ==========

/**
 * 发现页瀑布流
 * @param {Object} params - { page, limit, style?, type?, keyword? }
 */
export const getDiscover = (params = {}) => {
  const { page = 1, limit = 20, style, type, keyword } = params;
  let url = `/media/discover?page=${page}&limit=${limit}`;
  if (style) url += `&style=${encodeURIComponent(style)}`;
  if (type) url += `&type=${encodeURIComponent(type)}`;
  if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
  return request(url);
};

// ========== Liblib 素材接口 ==========

/** 上传素材 */
export const addLiblibData = (filePath, data = {}) => {
  return uploadFile("/liblib/add", filePath, "file", {
    title: data.title || "",
    style: data.style || "",
  });
};

/** 获取素材列表 */
export const getLiblibList = (page = 1, limit = 20) => {
  return request(`/liblib/list?page=${page}&limit=${limit}`);
};

// ========== 社交接口 ==========

/** 收藏/取消收藏 */
export const toggleFavorite = (mediaId) => {
  return request(`/social/favorite/${mediaId}`, "POST");
};

/** 检查是否已收藏 */
export const checkFavorited = (mediaId) => {
  return request(`/social/favorite/check/${mediaId}`);
};

/** 我的收藏列表 */
export const getMyFavorites = (page = 1, limit = 20) => {
  return request(`/social/favorites?page=${page}&limit=${limit}`);
};

/** 点赞/取消点赞 */
export const toggleLike = (mediaId) => {
  return request(`/social/like/${mediaId}`, "POST");
};

/** 检查是否已点赞 */
export const checkLiked = (mediaId) => {
  return request(`/social/like/check/${mediaId}`);
};

/** 发表评论 */
export const addComment = (mediaId, content, parentId) => {
  return request(`/social/comment/${mediaId}`, "POST", { content, parentId });
};

/** 获取评论列表 */
export const getComments = (mediaId, page = 1, limit = 20) => {
  return request(`/social/comments/${mediaId}?page=${page}&limit=${limit}`);
};

/** 删除评论 */
export const deleteComment = (commentId) => {
  return request(`/social/comment/${commentId}`, "DELETE");
};

/** 获取作品社交数据（点赞/收藏/评论数+用户状态） */
export const getSocialData = (mediaId) => {
  return request(`/social/data/${mediaId}`);
};

// ========== 积分接口 ==========

/** 获取我的积分信息 */
export const getCredits = () => {
  return request("/credits");
};

/** 每日签到 */
export const signIn = () => {
  return request("/credits/sign-in", "POST");
};

/** 积分变动记录 */
export const getCreditLogs = (page = 1, limit = 20) => {
  return request(`/credits/logs?page=${page}&limit=${limit}`);
};

// ========== 排行榜接口 ==========

/** 热门作品排行 */
export const getHotWorks = (limit = 20, type) => {
  let url = `/ranking/hot?limit=${limit}`;
  if (type) url += `&type=${type}`;
  return request(url);
};

/** 最新作品 */
export const getLatestWorks = (limit = 20, type) => {
  let url = `/ranking/latest?limit=${limit}`;
  if (type) url += `&type=${type}`;
  return request(url);
};

/** 每日精选 */
export const getDailyPicks = (limit = 10) => {
  return request(`/ranking/daily-picks?limit=${limit}`);
};

/** 热门风格统计 */
export const getHotStyles = () => {
  return request("/ranking/hot-styles");
};

/** 创作者排行 */
export const getCreatorRanking = (limit = 20) => {
  return request(`/ranking/creators?limit=${limit}`);
};

/** 平台统计数据 */
export const getPlatformStats = () => {
  return request("/ranking/stats");
};

// ========== 活动接口 ==========

/** 获取活动列表 */
export const getActivities = (status) => {
  let url = "/activities";
  if (status) url += `?status=${status}`;
  return request(url);
};

/** 获取活动详情 */
export const getActivityDetail = (id) => {
  return request(`/activities/${id}`);
};

/** 参与活动 */
export const joinActivity = (activityId, mediaId) => {
  return request(`/activities/${activityId}/join`, "POST", { mediaId });
};

/** 获取活动作品 */
export const getActivityWorks = (activityId, page = 1, limit = 20) => {
  return request(`/activities/${activityId}/works?page=${page}&limit=${limit}`);
};

// ========== 工具函数 ==========

/** 将文件读取为 base64 */
export const readFileAsBase64 = (filePath) => {
  return new Promise((resolve, reject) => {
    uni.getFileSystemManager().readFile({
      filePath,
      encoding: "base64",
      success: (res) => resolve(res.data),
      fail: (err) => reject(err),
    });
  });
};

/** 检查是否已登录 */
export const isLoggedIn = () => !!getToken();

/** 退出登录 */
export const logout = () => {
  uni.removeStorageSync("token");
  uni.removeStorageSync("userInfo");
};

export default {
  login,
  register,
  getMe,
  generateMedia,
  getMediaHistory,
  getMediaDetail,
  getRelatedWorks,
  deleteMedia,
  getUserStats,
  getDiscover,
  addLiblibData,
  getLiblibList,
  isLoggedIn,
  logout,
  BASE_URL,
};
