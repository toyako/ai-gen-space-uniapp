<template>
  <view class="page-container">
    <!-- Logo区域 -->
    <view class="logo-section">
      <view class="logo-icon">🎨</view>
      <view class="logo-title">AI 灵感工坊</view>
      <view class="logo-desc">{{ isRegister ? '创建账号开始创作' : '登录后体验更多功能' }}</view>
    </view>

    <!-- 登录/注册表单 -->
    <view class="form-section">
      <view class="input-group">
        <view class="input-icon">👤</view>
        <input
          class="input-field"
          v-model="form.username"
          placeholder="请输入用户名"
          placeholder-style="color: #666"
        />
      </view>

      <view class="input-group" v-if="isRegister">
        <view class="input-icon">✨</view>
        <input
          class="input-field"
          v-model="form.nickname"
          placeholder="请输入昵称（选填）"
          placeholder-style="color: #666"
        />
      </view>

      <view class="input-group">
        <view class="input-icon">🔒</view>
        <input
          class="input-field"
          v-model="form.password"
          type="password"
          :placeholder="isRegister ? '请设置密码（至少6位）' : '请输入密码'"
          placeholder-style="color: #666"
          :password="!showPassword"
        />
        <view class="eye-btn" @click="showPassword = !showPassword">
          <text>{{ showPassword ? '🙈' : '👁️' }}</text>
        </view>
      </view>

      <view class="input-group" v-if="isRegister">
        <view class="input-icon">🔒</view>
        <input
          class="input-field"
          v-model="form.confirmPassword"
          type="password"
          placeholder="请确认密码"
          placeholder-style="color: #666"
          :password="!showPassword"
        />
      </view>

      <view class="forgot-password" v-if="!isRegister" @click="showTip('找回密码')">
        <text>忘记密码？</text>
      </view>

      <button
        class="login-btn"
        :class="{ disabled: !canSubmit }"
        :loading="loading"
        @click="handleSubmit"
      >
        {{ isRegister ? '注册' : '登录' }}
      </button>

      <view class="register-link">
        <text>{{ isRegister ? '已有账号？' : '还没有账号？' }}</text>
        <text class="link" @click="toggleMode">{{ isRegister ? '立即登录' : '立即注册' }}</text>
      </view>
    </view>

    <!-- 其他登录方式 -->
    <view class="other-login" v-if="!isRegister">
      <view class="divider">
        <view class="line"></view>
        <text class="divider-text">其他登录方式</text>
        <view class="line"></view>
      </view>

      <view class="social-buttons">
        <view class="social-btn" @click="showTip('微信登录')">
          <text class="social-icon">💬</text>
          <text class="social-text">微信</text>
        </view>
        <view class="social-btn" @click="showTip('QQ登录')">
          <text class="social-icon">📱</text>
          <text class="social-text">QQ</text>
        </view>
      </view>
    </view>

    <!-- 协议 -->
    <view class="agreement">
      <view class="checkbox" :class="{ checked: agreeProtocol }" @click="agreeProtocol = !agreeProtocol">
        <text v-if="agreeProtocol">✓</text>
      </view>
      <text class="agreement-text">
        我已阅读并同意
        <text class="link">《用户协议》</text>
        和
        <text class="link">《隐私政策》</text>
      </text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { login, register } from '../../api/index.js'

const isRegister = ref(false)
const form = ref({
  username: '',
  password: '',
  confirmPassword: '',
  nickname: ''
})

const showPassword = ref(false)
const loading = ref(false)
const agreeProtocol = ref(false)

const canSubmit = computed(() => {
  const baseValid = form.value.username && form.value.password && agreeProtocol.value
  if (isRegister.value) {
    return baseValid && form.value.confirmPassword
  }
  return baseValid
})

const toggleMode = () => {
  isRegister.value = !isRegister.value
  form.value.confirmPassword = ''
  form.value.nickname = ''
}

const handleSubmit = async () => {
  if (!canSubmit.value) return

  // 注册时检查密码一致性
  if (isRegister.value) {
    if (form.value.password.length < 6) {
      uni.showToast({ title: '密码长度不能少于6位', icon: 'none' })
      return
    }
    if (form.value.password !== form.value.confirmPassword) {
      uni.showToast({ title: '两次密码不一致', icon: 'none' })
      return
    }
  }

  loading.value = true

  try {
    let res
    if (isRegister.value) {
      res = await register(form.value.username, form.value.password, form.value.nickname || form.value.username)
    } else {
      res = await login(form.value.username, form.value.password)
    }

    // 保存token和用户信息
    uni.setStorageSync('token', res.data.token)
    uni.setStorageSync('userInfo', JSON.stringify(res.data.user))

    uni.showToast({
      title: isRegister.value ? '注册成功' : '登录成功',
      icon: 'success'
    })

    // 返回上一页或首页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)

  } catch (e) {
    uni.showToast({
      title: e.message || (isRegister.value ? '注册失败' : '登录失败'),
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const showTip = (feature) => {
  uni.showToast({
    title: `${feature}功能开发中`,
    icon: 'none'
  })
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #0a0b10;
  color: #fff;
  padding: 0 50rpx;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 0 60rpx;
}

.logo-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.logo-title {
  font-size: 40rpx;
  font-weight: bold;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-desc {
  font-size: 26rpx;
  color: #888;
  margin-top: 12rpx;
}

.form-section {
  margin-bottom: 60rpx;
}

.input-group {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 50rpx;
  padding: 0 30rpx;
  margin-bottom: 24rpx;
  height: 100rpx;
}

.input-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.input-field {
  flex: 1;
  font-size: 28rpx;
  color: #fff;
}

.eye-btn {
  padding: 10rpx;
  font-size: 32rpx;
}

.forgot-password {
  text-align: right;
  margin-bottom: 40rpx;
  font-size: 26rpx;
  color: #a16bfd;
}

.login-btn {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
}

.login-btn.disabled {
  opacity: 0.5;
}

.register-link {
  text-align: center;
  margin-top: 30rpx;
  font-size: 26rpx;
  color: #888;
}

.link {
  color: #a16bfd;
}

.other-login {
  margin-top: 60rpx;
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 40rpx;
}

.line {
  flex: 1;
  height: 1rpx;
  background: rgba(255, 255, 255, 0.1);
}

.divider-text {
  padding: 0 20rpx;
  font-size: 24rpx;
  color: #888;
}

.social-buttons {
  display: flex;
  justify-content: center;
  gap: 80rpx;
}

.social-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.social-icon {
  font-size: 60rpx;
  width: 100rpx;
  height: 100rpx;
  line-height: 100rpx;
  text-align: center;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 50%;
}

.social-text {
  font-size: 24rpx;
  color: #888;
}

.agreement {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 60rpx;
  gap: 12rpx;
}

.checkbox {
  width: 36rpx;
  height: 36rpx;
  border: 2rpx solid #888;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
}

.checkbox.checked {
  background: #a16bfd;
  border-color: #a16bfd;
}

.agreement-text {
  font-size: 24rpx;
  color: #888;
}
</style>
