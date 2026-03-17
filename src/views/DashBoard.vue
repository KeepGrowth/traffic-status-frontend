<script setup>
import LineChart from '@/components/charts/LineChart.vue'
import { onBeforeMount, onBeforeUnmount, onMounted, ref } from 'vue'
import GaodeMap from '@/components/charts/GaodeMap.vue'
import useTrafficStore from '@/stores/trafficStatus.js'
import BarChart from '@/components/charts/BarChart.vue'
import { audioWorklet } from 'globals'

// 状态管理
const trafficStore = useTrafficStore()

// 1. 定义响应式数据来存储时间字符串
const currentTime = ref('')

// 2. 定义定时器引用
let timer = null

// 3. 格式化时间的辅助函数
const formatNumber = (n) => n.toString().padStart(2, '0')

// 4. 更新时间
const updateTime = () => {
  const now = new Date()

  const y = now.getFullYear()
  const mt = formatNumber(now.getMonth() + 1)
  const d = formatNumber(now.getDate())
  const h = formatNumber(now.getHours())
  const m = formatNumber(now.getMinutes())
  const s = formatNumber(now.getSeconds())

  // 更新
  currentTime.value = `${y}/${mt}/${d} ${h}:${m}:${s}`
}

// 获取图表数据
const chartData = ref([])
const getLocalChartData = async () => {
  chartData.value = await trafficStore.getChartData()
  console.log('加载完成', chartData.value)

}

onBeforeMount(async () => {
  // 请求指标数据
  await trafficStore.getLatestTrafficIndicator()
  // 请求图表数据
  await getLocalChartData()
})

onMounted(() => {
  // // 初始化立即执行一次，避免页面加载时有1秒空白
  // updateTime()
  // // 启动定时器
  // timer = setInterval(updateTime, 1000)
})

// 卸载时清除定时器，防止内存泄漏
onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})


// 下载报告触发事件
const downloadReport = async () => {
  await trafficStore.getReport()
}
</script>

<template>
  <div class="body-container">
    <!--头部-->
    <div class="head clearfix">
      <div class="menu menu1 pull_left">
        <div></div>
      </div>
      <h1 class="pull_left"><a href="#" @click="downloadReport">天源路交通态势看板中心</a>
      </h1>
    </div>
    <!--数据看板-->
    <div class="mainbox">
      <ul class="clearfix nav1" v-if="chartData && chartData.length > 0">
        <!--图表-->
        <li style="width: 25%">
          <line-chart
            class="boxnav"
            :title="'畅通比变化%'"
            :x-axis="(chartData[0]).data.datetime"
            :series="[{
              name:(chartData[0]).name,
              color:(chartData[0]).color,
              data:(chartData[0]).data.data
            }]"
          ></line-chart>
          <line-chart
            class="boxnav"
            :title="'缓行比变化%'"
            :x-axis="(chartData[1]).data.datetime"
            :series="[{
              name:(chartData[1]).name,
              color:(chartData[1]).color,
              data:(chartData[1]).data.data
            }]"
          ></line-chart>
          <line-chart
            class="boxnav"
            :chart-height="245"
            :title="'拥堵比变化%'"
            :x-axis="(chartData[2]).data.datetime"
            :series="[{
              name:(chartData[2]).name,
              color:(chartData[2]).color,
              data:(chartData[2]).data.data
            }]"
          ></line-chart>
        </li>
        <!--地图-->
        <li style="width: 50%">
          <div class="box">
            <div class="boxnav mapc" style="height: 500px; position: relative; padding: 0">
              <GaodeMap />
              <div class="map-container gallery-top">
                <!--统计指标-->
                <div class="mapnav">
                  <ul>
                    <li>
                      <div><span>畅通比</span>
                        <p>{{ trafficStore.traffic_info.expedite }} %</p></div>
                    </li>
                    <li>
                      <div><span>缓行比</span>
                        <p>{{ trafficStore.traffic_info.congested }}%</p></div>
                    </li>
                    <li>
                      <div><span>拥堵比</span>
                        <p>{{ trafficStore.traffic_info.blocked }}%</p></div>
                    </li>
                    <li>
                      <div><span>未知路段比</span>
                        <p>{{ trafficStore.traffic_info.unknown }}%</p></div>
                    </li>
                    <li>
                      <div>
                        <span>综合路况</span>
                        <p v-if="trafficStore.traffic_info.status===0">未知</p>
                        <p v-if="trafficStore.traffic_info.status===1">畅通</p>
                        <p v-if="trafficStore.traffic_info.status===2">缓行</p>
                        <p v-if="trafficStore.traffic_info.status===3">拥堵</p>
                      </div>
                    </li>
                  </ul>
                </div>
                <div class="map-wrapper">
                </div>
              </div>


            </div>
          </div>
          <ul class="nav1">
            <li style="width: 50%">
              <line-chart
                class="boxnav"
                :chart-height="200"
                :title="'未知道路比%'"
                :x-axis="(chartData[3]).data.datetime"
                :series="[{
              name:(chartData[3]).name,
              color:(chartData[3]).color,
              data:(chartData[3]).data.data
            }]"
              ></line-chart>
            </li>
            <li style="width: 50%">
              <bar-chart
                class="boxnav"
                :chart-height="200"
                :title="'综合路况统计(次)'"
                :x-axis="(chartData[7]).data.x_axis"
                :series="[{
              name:(chartData[7]).name,
              color:(chartData[7]).color,
              data:(chartData[7]).data.data
                }]"
              ></bar-chart>
            </li>
          </ul>
        </li>
        <li style="width: 25%">
          <div class="box">

            <div class="boxnav" style="height: 76px;">
              <div class="weather">
                <div class="">
                  <div class="wt1">
                    <div class="wt2"><img src="../images/weather.png">
                      <p>29<sup>℃</sup></p></div>
                    <span>多云转晴</span>
                  </div>

                </div>
                <div class="wt03">
                  <p><span>气温：</span>20 ~ 32℃</p>
                  <p><span>降水量：</span>32毫米</p>
                  <p><span>风况：</span>西北风微风</p>
                </div>
              </div>
            </div>
          </div>
          <line-chart class="boxnav" :chart-height="170"
                      :title="'从广汕立交桥到京珠高速出入口速度变化(km/h)'"
                      :x-axis="(chartData[4]).data.datetime"
                      :series="[{
              name:(chartData[4]).name,
              color:(chartData[4]).color,
              data:(chartData[4]).data.data
            }]"
          ></line-chart>
          <line-chart
            class="boxnav" :chart-height="170"
            :key=" 'jz-speed-chart'"
            :title="'京珠高速出入口附近速度变化(km/h)'"
            :x-axis="(chartData[5]).data.datetime"
            :series="[{
              name:(chartData[5]).name,
              color:(chartData[5]).color,
              data:(chartData[5]).data.data
            }]"
          ></line-chart>
          <line-chart
            class="boxnav" :chart-height="175"
            :title="'从京珠高速出入口到广汕立交桥速度变化(km/h)'"
            :x-axis="(chartData[6]).data.datetime"
            :series="[{
              name:(chartData[6]).name,
              color:(chartData[6]).color,
              data:(chartData[6]).data.data
            }]"
          ></line-chart>
        </li>
      </ul>


    </div>
  </div>
</template>

<style scoped>
/* CSS Document */
* {
  -webkit-box-sizing: border-box;
  -moz-box-sizing: border-box;
  box-sizing: border-box
}

*, body {
  padding: 0px;
  margin: 0px;
  font-family: "微软雅黑";
}


li {
  list-style-type: none;
}


i {
  margin: 0px;
  padding: 0px;
  text-indent: 0px;
}

img {
  border: none;
  max-width: 100%;
}

a {
  text-decoration: none;
  color: #fff;
}

a.active, a:focus {
  outline: none !important;
  text-decoration: none;
}

ol, ul, p, h1, h2, h3, h4, h5, h6 {
  padding: 0;
  margin: 0
}

a:hover {
  color: #06c;
  text-decoration: none !important
}

.clearfix:after, .clearfix:before {
  display: table;
  content: " "
}

.clearfix:after {
  clear: both
}

.pull_left {
  float: left;
}

.pulll_right {
  float: right;
}

i {
  font-style: normal;
}

.head {
  position: relative;
  display: flex;
  align-items: center; /* 垂直居中所有子元素 */
  padding-right: 60px;
}

.head h1 {
  width: 44%;
  font-size: 30px;
  text-align: center;
  line-height: 90px;
  color: #daf9ff;
}


.head .menu {
  width: 28%;
  align-items: center;
  align-content: center;
}


.head .home {
  position: absolute;
  left: 0;
  line-height: 90px;
}

.head .home a * {
  display: inline-block;
  vertical-align: middle;
}

.head .time {
  position: absolute;
  right: 0;
  line-height: 90px;
}


.head .menu li a:hover {
  color: #f4e925;
}

.menu li a:hover:before,
.menu li a:hover:after,
.menu li:hover:before,
.menu li:hover:after {
  border-color: #f4e925;
  opacity: 1;
}

.mainbox {
  padding: 0px 10px;
}

.nav1 {
  margin-left: -6px;
  margin-right: -6px;
}

.nav1 > li {
  padding: 0 6px;
  float: left;
}

.box {
  border: 1px solid rgba(7, 118, 181, .7);
  box-shadow: inset 0 0 5px rgba(7, 118, 181, .8);
  margin-bottom: 12px;
  position: relative;
}

.tit {
  padding: 10px 10px 10px 25px;
  border-bottom: 1px solid rgba(7, 118, 181, .7);
  font-size: 16px;
  font-weight: 500;
  position: relative;
}

.tit:before, .tit01:before {
  position: absolute;
  content: "";
  width: 6px;
  height: 6px;
  background: rgba(22, 214, 255, .9);
  box-shadow: 0 0 5px rgba(22, 214, 255, .9);
  border-radius: 10px;
  left: 10px;
  top: 18px;
}

.tit:after, .box:before {
  width: 100%;
  height: 1px;
  content: "";
  position: absolute;
  left: 0;
  bottom: -1px;
  background: linear-gradient(to right, #076ead, #4ba6e0, #076ead);
  box-shadow: 0 0 5px rgba(131, 189, 227, 1);
}

.box:before {
  top: -1px;
}

.boxnav {
  padding: 10px;
}

.nav2 {
}

.nav2 li:first-child {
  border: none;
}

.nav2 li {
  float: left;
  border-left: 1px solid rgba(7, 118, 181, .2);
  height: 240px;
  padding: 0 10px 10px 10px;
}

.tit01 {
  font-size: 16px;
  font-weight: 500;
  position: relative;
  padding-left: 15px;
}

.tit01:before {
  left: 3px;
  top: 8px;
}

.ftechart {
  height: 200px;;
}


@font-face {
  font-family: electronicFont;
  src: url(../font/DS-DIGIT.TTF)
}

.table1 th {
  border-bottom: 1px solid #407abd;
  font-size: 14px;
  text-align: center;
  padding: 6px 0;
  color: rgba(255, 255, 255, .8)
}

.table1 td {
  border-bottom: 1px dotted #407abd;
  font-size: 12px;
  padding: 6px 0;
  text-align: center;
  color: rgba(255, 255, 255, 1)
}

.table1 tr:last-child td {
  border: none;
}

.mapc {
  background: url(../images/bg3.png) no-repeat center center;
  background-size: 100% 100%
}

.map {
  position: relative;
  height: 100%;
  padding-top: 100px;
}

.map img {
}

.mapnav {
  position: absolute;
  z-index: 100;
  left: 15px;
  top: 10px;
}

.mapnav div {
  background: url(../images/bg1.png) no-repeat;
  background-size: 100% auto;
  width: 150px;
  text-align: center;
  padding: 15px 0;
  line-height: 120%;
}

.mapnav div span {
  font-size: 14px;
  opacity: .9
}

.mapnav div p {
  font-size: 30px;
  color: #5ee6ff;
  text-shadow: 0 0 5px #5ee6ff;
  font-weight: bold;
  padding-top: 5px;;
  font-family: electronicFont;
}

.mapnav li {
  float: left;
  margin-right: 6px;
}

.map-container {
  width: 100%;
  height: 300px;
  margin-left: auto;
  margin-right: auto
}


.gallery-top {
  height: 80%;
  width: 100%
}

.gnlb {
  text-align: center;
}

.gnlb li {
  position: relative;
  display: inline-block;
  width: 48%;
  border: 1px solid #3e6ec0;
  margin: 6px 0;
}

.gnlb li span {
  display: block;
  padding: 6px 0;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 1);
}

.gnlb li span em {
  font-size: 18px;
  color: #FFDB6C;
  font-style: normal;
  font-family: electronicFont;
}

.gnlb li:before,
.gnlb li:after {
  position: absolute;
  width: 10px;
  height: 5px;
  content: "";
  border-top: 2px solid #1a8bc2;
  top: -2px;
  border-radius: 2px;
}

.gnlb li:before, .gnlb li span:before {
  border-left: 2px solid #1a8bc2;
  left: -2px;
}

.gnlb li:after, .gnlb li span:after {
  border-right: 2px solid #1a8bc2;
  right: -2px;
}

.gnlb li span {
  position: relative;
}

.gnlb li span:before,
.gnlb li span:after {
  position: absolute;
  width: 10px;
  height: 5px;
  content: "";
  border-bottom: 2px solid #1a8bc2;
  bottom: -2px;
  border-radius: 2px;
}


.weather {
  display: flex;
  justify-content: space-between;
  padding: 0 30px;
  height: 100%;
  align-items: center;
}

.wt2 {
  display: flex;
  align-items: center;
}

.wt2 p {
  font-size: 32px;
  padding-left: 10px;
  line-height: 100%;
}

.wt2 p sup {
  font-size: 14px;
}

.wt1 span {
  font-size: 12px;
}

.wt1 img {
  width: 36px;
}

.wt03 p {
  line-height: 140%;
  font-size: 14px;
}

.wt03 p span {
  display: inline-block;
  width: 70px;
  text-align: right;
  opacity: .6;
}

* {
  font-family: "华文中宋", serif;
}
</style>
