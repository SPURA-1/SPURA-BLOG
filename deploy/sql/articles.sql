-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- 主机： localhost
-- 生成日期： 2023-08-10 01:34:51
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
-- 表的结构 `articles`
--

CREATE TABLE `articles` (
  `id` int(11) NOT NULL COMMENT '文章ID',
  `title` varchar(255) NOT NULL COMMENT '标题',
  `content` text NOT NULL COMMENT '内容',
  `publish_date` datetime NOT NULL COMMENT '发布日期',
  `category` int(11) DEFAULT NULL COMMENT '文章分类ID',
  `image_path` varchar(255) DEFAULT NULL COMMENT '文章图片路径',
  `status` tinyint(4) DEFAULT '1' COMMENT '文章状态: 1-显示, 0-隐藏'
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- 转存表中的数据 `articles`
--

INSERT INTO `articles` (`id`, `title`, `content`, `publish_date`, `category`, `image_path`, `status`) VALUES
(1, 'Sample Article 1', 'This is the content of sample article 1.', '2023-08-09 13:54:13', 1, 'sample_image1.jpg', 0),
(2, 'Sample Article 2', 'This is the content of sample article 2.', '2023-08-09 13:54:13', 2, 'sample_image2.jpg', 0),
(3, 'Sample Article 3', 'This is the content of sample article 3 with no category.', '2023-08-09 13:54:13', 1, 'sample_image3.jpg', 1);

--
-- 触发器 `articles`
--
DELIMITER $$
CREATE TRIGGER `set_default_category` BEFORE INSERT ON `articles` FOR EACH ROW BEGIN
  DECLARE default_category_id INT;
  SET default_category_id = (SELECT id FROM categories WHERE name = '未分类');
  IF NEW.category IS NULL THEN
    SET NEW.category = default_category_id;
  END IF;
END
$$
DELIMITER ;

--
-- 转储表的索引
--

--
-- 表的索引 `articles`
--
ALTER TABLE `articles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category` (`category`);

--
-- 在导出的表使用AUTO_INCREMENT
--

--
-- 使用表AUTO_INCREMENT `articles`
--
ALTER TABLE `articles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '文章ID', AUTO_INCREMENT=7;

--
-- 限制导出的表
--

--
-- 限制表 `articles`
--
ALTER TABLE `articles`
  ADD CONSTRAINT `articles_ibfk_1` FOREIGN KEY (`category`) REFERENCES `categories` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
