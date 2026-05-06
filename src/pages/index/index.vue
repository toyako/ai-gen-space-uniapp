<template>
    <view class="page-container">
        <!-- 头部标题区 -->
        <view class="header">
            <view class="main-title">AI 灵感·奇幻工坊</view>
            <view class="sub-title">释放你的创造力</view>
        </view>

        <!-- 毛玻璃 Tabs -->
        <view class="tabs-wrapper">
            <view class="tabs">
                <view class="tabs-track" :style="{ transform: currentTab === 'music' ? 'translateX(100%)' : 'translateX(0)' }"></view>
                <view
                    class="tab-item"
                    :class="{ active: currentTab === 'image' }"
                    @click="switchTab('image')"
                >
                    🎨 艺术漫游
                </view>
                <view
                    class="tab-item"
                    :class="{ active: currentTab === 'music' }"
                    @click="switchTab('music')"
                >
                    🎵 音乐造梦
                </view>
            </view>
        </view>

        <!-- 🌟 内容区：图像生成 -->
        <view
            class="content-scroll"
            v-show="currentTab === 'image'"
        >
            <!-- 1. 透明圆角内置发光上传区 -->
            <view class="upload-area pressable" @click="chooseImage">
                <image
                    v-if="uploadedImg"
                    :src="uploadedImg"
                    class="preview-img"
                    mode="aspectFill"
                />
                <view v-else class="upload-placeholder">
                    <view class="glow-icon-wrapper">
                        <view class="glow-icon">+</view>
                        <view class="ripple"></view>
                        <view class="ripple ripple-delay"></view>
                    </view>
                    <text class="upload-text">唤醒图源 · 点击上传</text>
                </view>
                <view v-if="isGenerating" class="scan-line"></view>
            </view>

            <!-- 2. 双排宫格风格选择 -->
            <view class="section-title">
                <text class="title-icon">✨</text>
                <text>灵感图谱</text>
            </view>
            <view class="style-grid">
                <view
                    class="style-card pressable"
                    v-for="(item, index) in styleOptions"
                    :key="item.id"
                    :class="{ selected: selectedStyle === item.id }"
                    :style="{ animationDelay: index * 0.08 + 's' }"
                    @click="selectedStyle = item.id"
                >
                    <image
                        class="style-cover"
                        :src="item.cover"
                        mode="aspectFill"
                    />
                    <view class="style-overlay">
                        <text class="style-name">{{ item.name }}</text>
                    </view>
                    <view v-if="selectedStyle === item.id" class="selected-check">✓</view>
                </view>
            </view>

            <!-- 3. 胶囊渐变按钮 -->
            <view class="btn-container">
                <button
                    class="generate-btn"
                    :class="{ loading: isGenerating }"
                    hover-class="btn-active"
                    @click="startGenerateImage"
                >
                    <text v-if="!isGenerating">🚀 开启风格大爆炸</text>
                    <text v-else>⏳ 维度重构中...</text>
                </button>
            </view>

            <!-- 4. 历史记录展示 -->
            <view class="section-title db-title">
                <text class="title-icon">💎</text>
                <text>灵感典藏录</text>
            </view>

            <!-- 骨架屏 -->
            <view v-if="isLoading" class="db-gallery">
                <view class="db-card skeleton-card" v-for="i in 6" :key="i">
                    <view class="skeleton" style="width:100%;height:100%;"></view>
                </view>
            </view>

            <!-- 真实数据 -->
            <view v-else class="db-gallery">
                <view
                    class="db-card pressable"
                    v-for="(dbItem, index) in dbHistoryList"
                    :key="dbItem._id || index"
                    :style="{ animationDelay: index * 0.06 + 's' }"
                >
                    <image
                        class="db-image"
                        :src="dbItem.image_url || dbItem.url"
                        mode="aspectFill"
                    />
                    <view class="db-info">
                        <view class="db-name">{{ dbItem.title }}</view>
                    </view>
                </view>
            </view>

            <view
                v-if="dbHistoryList.length === 0 && !isLoading"
                class="empty-tip"
            >
                <text class="empty-icon">🖼️</text>
                <text class="empty-text">暂无数据，上传图片开始创作吧</text>
            </view>
            <view class="bottom-spacer"></view>
        </view>

        <!-- 🌟 内容区：音乐创作 -->
        <view
            class="content-scroll"
            v-show="currentTab === 'music'"
        >
            <view class="music-player-card">
                <view
                    class="record-wrapper"
                    :class="{ 'is-playing': isPlaying }"
                >
                    <view class="record-disc">
                        <view class="record-groove"></view>
                        <view class="record-center">🎵</view>
                    </view>
                </view>

                <view class="music-title">{{ isPlaying ? '正在播放' : '等待唤醒' }}</view>

                <view class="player-controls">
                    <view class="play-btn pressable" @click="togglePlay">
                        <text class="play-icon">{{ isPlaying ? "⏸" : "▶" }}</text>
                    </view>
                    <view class="progress-wrapper">
                        <slider
                            class="slider"
                            :value="musicProgress"
                            @change="onSliderChange"
                            @changing="onSliderChanging"
                            activeColor="#a16bfd"
                            backgroundColor="rgba(255,255,255,0.08)"
                            block-size="14"
                            block-color="#fff"
                        />
                        <view class="time-display">
                            <text>{{ formatTime(currentTime) }}</text>
                            <text>{{ formatTime(duration) }}</text>
                        </view>
                    </view>
                </view>
            </view>

            <view class="btn-container mt-large">
                <button
                    class="generate-btn music-btn"
                    :class="{ loading: isGeneratingMusic }"
                    hover-class="btn-active"
                    @click="startGenerateMusic"
                >
                    <text v-if="!isGeneratingMusic">🎹 唤醒旋律矩阵</text>
                    <text v-else>🎼 旋律编译中...</text>
                </button>
            </view>
        </view>
    </view>
    <custom-tabbar />
</template>

<script setup>
import CustomTabbar from "../../components/custom-tabbar/custom-tabbar.vue";
import { ref, onMounted, onUnmounted } from "vue";
import {
    addLiblibData,
    getLiblibList,
    generateMedia,
    getMediaHistory,
    readFileAsBase64,
} from "../../api/index.js";

// --- 状态控制 ---
const currentTab = ref("image");
const isGenerating = ref(false);
const isGeneratingMusic = ref(false);
const isLoading = ref(false);

const switchTab = (tab) => {
    currentTab.value = tab;
};

// --- 图像生成相关 ---
const uploadedImg = ref("");
const selectedStyle = ref(1);
const styleOptions = ref([
    {
        id: 1,
        name: "霓虹秘境",
        cover: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=200&auto=format&fit=crop",
    },
    {
        id: 2,
        name: "琉璃彩绘",
        cover: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=200&auto=format&fit=crop",
    },
    {
        id: 3,
        name: "古典油彩",
        cover: "https://images.unsplash.com/photo-1579762715111-aa2f071f12b4?q=80&w=200&auto=format&fit=crop",
    },
    {
        id: 4,
        name: "幻境水墨",
        cover: "https://images.unsplash.com/photo-1605364132007-96a1523ec393?q=80&w=200&auto=format&fit=crop",
    },
]);

// 获取当前选中风格名称
const getSelectedStyleName = () => {
    const found = styleOptions.value.find((s) => s.id === selectedStyle.value);
    return found ? found.name : "未知风格";
};

// 历史数据列表
const dbHistoryList = ref([]);

// 从后端获取数据
const loadData = async () => {
    isLoading.value = true;
    try {
        const res = await getLiblibList(1, 20);
        dbHistoryList.value = res.data || [];
        console.log("✅ 成功获取历史数据:", dbHistoryList.value.length, "条");
    } catch (e) {
        console.error("❌ 获取数据失败:", e);
    } finally {
        isLoading.value = false;
    }
};

// 选择图片
const chooseImage = () => {
    uni.chooseImage({
        count: 1,
        success: (res) => {
            uploadedImg.value = res.tempFilePaths[0];
        },
    });
};

// 图像生成
const startGenerateImage = async () => {
    if (!uploadedImg.value) {
        return uni.showToast({ title: "请先上传图源", icon: "none" });
    }
    isGenerating.value = true;
    uni.showLoading({ title: "AI 构思中..." });

    try {
        const styleName = getSelectedStyleName();
        let generatedUrl = "";

        const storeRes = await addLiblibData(uploadedImg.value, {
            title: `${styleName} - ${new Date().toLocaleString()}`,
            style: styleName,
        });
        console.log("✅ 源图已存储:", storeRes);

        try {
            const aiRes = await generateMedia({
                type: "image",
                style: styleName,
                referImage: uploadedImg.value,
            });
            generatedUrl = aiRes.data?.url || "";
            console.log("✅ AI 生成结果:", aiRes);
        } catch (aiErr) {
            console.warn("⚠️ AI 生成暂不可用，源图已保存:", aiErr);
        }

        await loadData();

        uni.showToast({
            title: generatedUrl ? "灵感已唤醒！" : "图片已保存（AI 生成暂不可用）",
            icon: "success",
        });
    } catch (e) {
        console.error("❌ 操作失败:", e);
        uni.showToast({ title: e.message || "操作失败，请重试", icon: "none" });
    } finally {
        isGenerating.value = false;
        uni.hideLoading();
    }
};

// 音乐生成
const startGenerateMusic = async () => {
    isGeneratingMusic.value = true;
    uni.showLoading({ title: "旋律编译中..." });

    try {
        const res = await generateMedia({
            type: "music",
            style: "电子流行",
        });
        console.log("✅ 音乐生成结果:", res);

        const musicUrl = res.data?.url || "";
        if (musicUrl) {
            innerAudioContext.src = musicUrl;
            setTimeout(() => {
                innerAudioContext.play();
            }, 100);
            uni.showToast({ title: "旋律已就绪！", icon: "success" });
        }
    } catch (e) {
        console.error("❌ 音乐生成失败:", e);
        uni.showToast({ title: e.message || "生成失败，请重试", icon: "none" });
    } finally {
        isGeneratingMusic.value = false;
        uni.hideLoading();
    }
};

// --- 音乐播放器相关 ---
const innerAudioContext = uni.createInnerAudioContext();
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const musicProgress = ref(0);
let isDragging = false;

onMounted(() => {
    loadData();

    innerAudioContext.src =
        "https://bjetxgzv.cdn.bspapp.com/VKCEYUGU-hello-uniapp/2cc220e0-c27a-11ea-9dfb-6da8e309e0d8.mp3";

    innerAudioContext.onPlay(() => {
        isPlaying.value = true;
    });
    innerAudioContext.onPause(() => {
        isPlaying.value = false;
    });
    innerAudioContext.onTimeUpdate(() => {
        if (!isDragging) {
            currentTime.value = innerAudioContext.currentTime;
            duration.value = innerAudioContext.duration || 0;
            if (duration.value > 0) {
                musicProgress.value = (currentTime.value / duration.value) * 100;
            }
        }
    });
    innerAudioContext.onEnded(() => {
        isPlaying.value = false;
        musicProgress.value = 0;
        currentTime.value = 0;
    });
});

onUnmounted(() => {
    innerAudioContext.destroy();
});

const togglePlay = () => {
    if (isPlaying.value) {
        innerAudioContext.pause();
    } else {
        innerAudioContext.play();
    }
};

const onSliderChanging = () => {
    isDragging = true;
};

const onSliderChange = (e) => {
    const percent = e.detail.value;
    const seekTime = (percent / 100) * duration.value;
    innerAudioContext.seek(seekTime);
    isDragging = false;
};

const formatTime = (time) => {
    const minutes = Math.floor(time / 60) || 0;
    const seconds = Math.floor(time % 60) || 0;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};
</script>

<style lang="scss" scoped>
/* 全局暗黑背景 */
.page-container {
    padding: 0 30rpx;
    padding-bottom: calc(110rpx + env(safe-area-inset-bottom));
    min-height: 100vh;
    background-color: #0a0b10;
    color: #fff;
    display: flex;
    flex-direction: column;
    font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    box-sizing: border-box;
}

/* 标题区 */
.header {
    padding: 60rpx 20rpx 16rpx;
    text-align: center;
}

.main-title {
    font-size: 30rpx;
    font-weight: 900;
    letter-spacing: 3rpx;
    background: linear-gradient(135deg, #a16bfd 0%, #6ec1ff 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 4rpx 20rpx rgba(161, 107, 253, 0.25);
}

.sub-title {
    font-size: 22rpx;
    color: #6b7280;
    margin-top: 8rpx;
    letter-spacing: 2rpx;
}

/* 毛玻璃 Tabs */
.tabs-wrapper {
    padding: 0 20rpx;
    margin-bottom: 24rpx;
}

.tabs {
    display: flex;
    position: relative;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 16rpx;
    padding: 6rpx;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1rpx solid rgba(255, 255, 255, 0.06);
    overflow: hidden;
}

.tabs-track {
    position: absolute;
    top: 6rpx;
    left: 6rpx;
    width: calc(50% - 6rpx);
    height: calc(100% - 12rpx);
    background: rgba(161, 107, 253, 0.25);
    border-radius: 12rpx;
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 2rpx 12rpx rgba(161, 107, 253, 0.15);
}

.tab-item {
    flex: 1;
    text-align: center;
    padding: 14rpx 0;
    font-size: 24rpx;
    color: #888;
    border-radius: 12rpx;
    transition: all 0.3s ease;
    position: relative;
    z-index: 1;
}

.tab-item.active {
    color: #fff;
    font-weight: 600;
}

.content-scroll {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 0 20rpx;
}

/* 透明内发光上传区 */
.upload-area {
    position: relative;
    width: 100%;
    height: 260rpx;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 24rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
    box-shadow: inset 0 0 30rpx rgba(255, 255, 255, 0.04);
    border: 1rpx solid rgba(255, 255, 255, 0.06);
    animation: fadeInUp 0.5s ease both;
}

.upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.glow-icon-wrapper {
    position: relative;
    width: 72rpx;
    height: 72rpx;
    margin-bottom: 16rpx;
}

.glow-icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #9f4ffd, #5383fd);
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 36rpx;
    font-weight: 300;
    color: #fff;
    position: relative;
    z-index: 2;
    box-shadow: 0 4rpx 20rpx rgba(159, 79, 253, 0.4);
}

.ripple {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 50%;
    border: 2rpx solid rgba(83, 131, 253, 0.4);
    animation: rippleAnim 2.5s infinite ease-out;
    z-index: 1;
}

.ripple-delay {
    animation-delay: 1.2s;
}

@keyframes rippleAnim {
    0% {
        transform: scale(1);
        opacity: 0.6;
    }
    100% {
        transform: scale(1.8);
        opacity: 0;
    }
}

.upload-text {
    font-size: 24rpx;
    color: #6b7280;
    letter-spacing: 1rpx;
}

.preview-img {
    width: 100%;
    height: 100%;
}

.scan-line {
    position: absolute;
    left: 0;
    right: 0;
    top: -10%;
    height: 8%;
    background: linear-gradient(to bottom, transparent, rgba(110, 193, 255, 0.7));
    box-shadow: 0 4rpx 20rpx rgba(110, 193, 255, 0.3);
    animation: scan 1.8s infinite linear;
}

@keyframes scan {
    0% { top: -10%; }
    100% { top: 100%; }
}

/* 标题样式 */
.section-title {
    margin: 36rpx 0 20rpx;
    font-size: 28rpx;
    font-weight: 700;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 10rpx;
}

.title-icon {
    font-size: 28rpx;
}

/* 2xN 宫格风格区 */
.style-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16rpx;
}

.style-card {
    position: relative;
    border-radius: 20rpx;
    overflow: hidden;
    border: 2rpx solid transparent;
    transition: all 0.3s ease;
    animation: fadeInUp 0.5s ease both;
    aspect-ratio: 1;
}

.style-cover {
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.04);
}

.style-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 20rpx 16rpx 16rpx;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}

.style-name {
    font-size: 24rpx;
    color: #e2e8f0;
    letter-spacing: 1rpx;
}

.style-card.selected {
    border-color: #a16bfd;
    box-shadow: 0 0 20rpx rgba(161, 107, 253, 0.35);
    transform: scale(0.98);
}

.style-card.selected .style-name {
    color: #fff;
    font-weight: bold;
}

.selected-check {
    position: absolute;
    top: 12rpx;
    right: 12rpx;
    width: 36rpx;
    height: 36rpx;
    background: #a16bfd;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20rpx;
    color: #fff;
    box-shadow: 0 2rpx 8rpx rgba(161, 107, 253, 0.5);
}

/* 胶囊生成按钮 */
.btn-container {
    margin-top: 40rpx;
}

.generate-btn {
    width: 100%;
    height: 64rpx;
    line-height: 64rpx;
    border-radius: 999rpx;
    background: linear-gradient(90deg, #9f4ffd, #5383fd);
    color: #fff;
    font-size: 28rpx;
    font-weight: 700;
    border: none;
    box-shadow: 0 8rpx 28rpx rgba(159, 79, 253, 0.3);
    transition: all 0.2s;
    letter-spacing: 2rpx;
}

.btn-active {
    transform: scale(0.96);
    opacity: 0.9;
}

.generate-btn.loading {
    opacity: 0.7;
    animation: pulseGlow 1.5s infinite;
}

@keyframes pulseGlow {
    0%, 100% { box-shadow: 0 8rpx 28rpx rgba(159, 79, 253, 0.3); }
    50% { box-shadow: 0 8rpx 36rpx rgba(159, 79, 253, 0.5); }
}

/* 画廊模块 */
.db-title {
    margin-top: 48rpx;
    border-top: 1rpx solid rgba(255, 255, 255, 0.04);
    padding-top: 32rpx;
}

.db-gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12rpx;
}

.db-card {
    background: rgba(255, 255, 255, 0.04);
    border: 1rpx solid rgba(255, 255, 255, 0.06);
    border-radius: 16rpx;
    overflow: hidden;
    position: relative;
    aspect-ratio: 3 / 4;
    animation: fadeInScale 0.4s ease both;
}

.skeleton-card {
    animation: none;
}

.db-image {
    width: 100%;
    height: 100%;
    display: block;
}

.db-info {
    padding: 12rpx;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.65));
}

.db-name {
    font-size: 22rpx;
    font-weight: 600;
    color: #e2e8f0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 空状态提示 */
.empty-tip {
    text-align: center;
    padding: 60rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
}

.empty-icon {
    font-size: 60rpx;
    opacity: 0.5;
}

.empty-text {
    color: #555;
    font-size: 24rpx;
}

/* 音乐模块 UI */
.mt-large {
    margin-top: 60rpx;
}

.music-btn {
    background: linear-gradient(90deg, #ff6b9d, #a16bfd);
    box-shadow: 0 8rpx 24rpx rgba(255, 107, 157, 0.2);
}

.music-player-card {
    margin-top: 30rpx;
    background: rgba(255, 255, 255, 0.03);
    border: 1rpx solid rgba(255, 255, 255, 0.06);
    border-radius: 28rpx;
    padding: 40rpx 24rpx;
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(15px);
    display: flex;
    flex-direction: column;
    align-items: center;
}

.record-wrapper {
    width: 160rpx;
    height: 160rpx;
    margin-bottom: 20rpx;
    transition: transform 0.3s;
}

.record-disc {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: linear-gradient(135deg, #1a1c29, #0d0e14);
    border: 6rpx solid rgba(255, 255, 255, 0.08);
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.5);
    position: relative;
    overflow: hidden;
}

.record-groove {
    position: absolute;
    inset: 12rpx;
    border-radius: 50%;
    border: 1rpx solid rgba(255, 255, 255, 0.04);
}

.record-wrapper.is-playing .record-disc {
    animation: spin 4s linear infinite;
}

@keyframes spin {
    100% { transform: rotate(360deg); }
}

.record-center {
    width: 40rpx;
    height: 40rpx;
    background: linear-gradient(135deg, #a16bfd, #7c3aed);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20rpx;
    z-index: 1;
    box-shadow: 0 0 12rpx rgba(161, 107, 253, 0.4);
}

.music-title {
    font-size: 24rpx;
    color: #6b7280;
    margin-bottom: 24rpx;
}

.player-controls {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 16rpx;
}

.play-btn {
    width: 56rpx;
    height: 56rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.play-icon {
    color: #fff;
    font-size: 22rpx;
    margin-left: 2rpx;
}

.progress-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.time-display {
    display: flex;
    justify-content: space-between;
    font-size: 20rpx;
    color: #6b7280;
    padding: 0 12rpx;
    margin-top: -4rpx;
}

.bottom-spacer {
    height: 40rpx;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20rpx);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fadeInScale {
    from {
        opacity: 0;
        transform: scale(0.92);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}
</style>
