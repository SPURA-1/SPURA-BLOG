-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- 主机： localhost
-- 生成日期： 2023-07-29 03:47:09
-- 服务器版本： 5.7.40-log
-- PHP 版本： 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- 数据库： `my_db_01`
--

-- --------------------------------------------------------

--
-- 表的结构 `comments`
--

CREATE TABLE `comments` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `content` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
  `created_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- 转存表中的数据 `comments`
--

INSERT INTO `comments` (`id`, `username`, `content`, `created_time`, `ip_address`, `city`) VALUES
(4, 'Donald', '路过', '2023-07-13 12:23:52', NULL, '上海'),
(7, '亚菲利欧', '666', '2023-07-15 04:28:01', '141.94.104.227', '巴黎'),
(8, 'Mickey', '你好', '2023-07-15 06:07:19', '::ffff:118.113.0.103', 'Chengdu'),
(9, 'Goofy', '꿨뾇', '2023-07-15 06:12:09', '::ffff:118.113.0.103', '重庆'),
(10, 'Mickey', 'TEST', '2023-07-15 06:48:39', '::ffff:118.113.0.103', 'Chengdu'),
(11, 'Donald', 'TEST', '2023-07-15 06:48:41', '::ffff:118.113.0.103', 'Chengdu'),
(17, 'Jerry', 'test111\n', '2023-07-15 12:04:56', '::ffff:101.88.141.97', 'Shanghai'),
(18, 'Mickey', '😅🏀🐥ikun', '2023-07-15 12:11:50', '::ffff:101.88.183.170', 'Shanghai'),
(19, 'mmqz', '😀qq', '2023-07-15 12:12:54', '::ffff:101.88.141.97', 'Shanghai'),
(20, 'Mickey', '📱@@', '2023-07-16 17:51:49', '::ffff:118.113.0.103', 'Chengdu'),
(21, 'TEST', '测试测试🎶🎶🎶', '2023-07-21 01:58:13', '::ffff:182.148.13.85', 'Chengdu');

--
-- 转储表的索引
--

--
-- 表的索引 `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`);

--
-- 在导出的表使用AUTO_INCREMENT
--

--
-- 使用表AUTO_INCREMENT `comments`
--
ALTER TABLE `comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
