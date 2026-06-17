-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: lablink_db2
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL,
  `studentId` int DEFAULT NULL,
  `date` date NOT NULL,
  `status` varchar(10) NOT NULL,
  `teacherId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `studentId` (`studentId`),
  KEY `teacherId` (`teacherId`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`teacherId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,6,'2025-09-20','present',2),(2,7,'2025-09-20','present',2),(3,8,'2025-09-20','absent',2),(4,9,'2025-09-20','present',2),(5,10,'2025-09-20','present',2),(6,6,'2025-09-21','present',3),(7,7,'2025-09-21','present',3),(8,8,'2025-09-21','present',3),(9,9,'2025-09-21','present',3),(10,10,'2025-09-21','absent',3),(11,6,'2025-09-22','present',2),(12,7,'2025-09-22','absent',2),(13,8,'2025-09-22','present',2),(14,9,'2025-09-22','present',2),(15,10,'2025-09-22','present',2),(16,6,'2025-09-27','present',2),(17,7,'2025-09-27','present',2),(18,8,'2025-09-27','present',2),(19,9,'2025-09-27','absent',2),(20,10,'2025-09-27','present',2),(21,6,'2025-09-28','present',3),(22,7,'2025-09-28','present',3),(23,8,'2025-09-28','present',3),(24,9,'2025-09-28','present',3),(25,10,'2025-09-28','present',3),(26,6,'2025-09-29','present',2),(27,7,'2025-09-29','present',2),(28,8,'2025-09-29','present',2),(29,9,'2025-09-29','present',2),(30,10,'2025-09-29','present',2),(31,6,'2025-10-12','present',2),(32,7,'2025-10-12','present',2),(33,8,'2025-10-12','absent',2),(34,9,'2025-10-12','present',2),(35,10,'2025-10-12','present',2),(36,6,'2025-10-13','present',2),(37,7,'2025-10-13','present',2),(38,8,'2025-10-13','absent',2),(39,9,'2025-10-13','absent',2),(40,10,'2025-10-13','present',2),(41,11,'2025-10-13','present',2),(42,6,'2025-11-16','present',2),(43,7,'2025-11-16','present',2),(44,8,'2025-11-16','present',2),(45,9,'2025-11-16','present',2),(46,10,'2025-11-16','present',2),(47,11,'2025-11-16','present',2),(48,12,'2025-11-16','present',2);
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `computers`
--

DROP TABLE IF EXISTS `computers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `computers` (
  `id` varchar(10) NOT NULL,
  `status` varchar(20) NOT NULL,
  `reportedBy` int DEFAULT NULL,
  `issue` varchar(255) DEFAULT NULL,
  `labId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `labId` (`labId`),
  CONSTRAINT `computers_ibfk_1` FOREIGN KEY (`labId`) REFERENCES `labs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `computers`
--

LOCK TABLES `computers` WRITE;
/*!40000 ALTER TABLE `computers` DISABLE KEYS */;
INSERT INTO `computers` VALUES ('L1-C01','operational',NULL,NULL,1),('L1-C02','operational',NULL,NULL,1),('L1-C03','maintenance',2,'Monitor not working',1),('L1-C04','operational',NULL,NULL,1),('L1-C05','operational',NULL,NULL,1),('L1-C06','operational',NULL,NULL,1),('L1-C07','operational',NULL,NULL,1),('L1-C08','operational',NULL,NULL,1),('L1-C09','operational',NULL,NULL,1),('L1-C10','operational',NULL,NULL,1),('L2-C01','operational',NULL,NULL,2),('L2-C02','operational',NULL,NULL,2),('L2-C03','operational',NULL,NULL,2),('L2-C04','operational',NULL,NULL,2),('L2-C05','out-of-order',1,'CPU fan broken',2),('L2-C06','operational',NULL,NULL,2),('L2-C07','operational',NULL,NULL,2),('L2-C08','operational',NULL,NULL,2),('L2-C09','operational',NULL,NULL,2),('L2-C10','operational',NULL,NULL,2),('L3-C01','operational',NULL,NULL,3),('L3-C02','operational',NULL,NULL,3),('L3-C03','operational',NULL,NULL,3),('L3-C04','operational',NULL,NULL,3),('L3-C05','operational',NULL,NULL,3),('L3-C06','operational',NULL,NULL,3),('L3-C07','operational',NULL,NULL,3),('L3-C08','operational',NULL,NULL,3),('L3-C09','operational',NULL,NULL,3),('L3-C10','operational',NULL,NULL,3);
/*!40000 ALTER TABLE `computers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `id` int NOT NULL,
  `userId` int DEFAULT NULL,
  `type` varchar(15) NOT NULL,
  `message` text NOT NULL,
  `date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
INSERT INTO `feedback` VALUES (1,6,'feedback','The new software is great!','2025-10-01'),(2,2,'suggestion','Could we get more ergonomic chairs?','2025-10-02');
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `labs`
--

DROP TABLE IF EXISTS `labs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `labs` (
  `id` int NOT NULL,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `labs`
--

LOCK TABLES `labs` WRITE;
/*!40000 ALTER TABLE `labs` DISABLE KEYS */;
INSERT INTO `labs` VALUES (1,'Lab 1'),(2,'Lab 2'),(3,'Lab 3');
/*!40000 ALTER TABLE `labs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `labschedule`
--

DROP TABLE IF EXISTS `labschedule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `labschedule` (
  `id` int NOT NULL,
  `day` varchar(10) NOT NULL,
  `time` varchar(50) NOT NULL,
  `course` varchar(50) NOT NULL,
  `teacherId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `teacherId` (`teacherId`),
  CONSTRAINT `labschedule_ibfk_1` FOREIGN KEY (`teacherId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `labschedule`
--

LOCK TABLES `labschedule` WRITE;
/*!40000 ALTER TABLE `labschedule` DISABLE KEYS */;
INSERT INTO `labschedule` VALUES (1,'Monday','10:00 - 12:00','CS101',2),(2,'Tuesday','14:00 - 16:00','CS202',3),(3,'Wednesday','09:00 - 11:00','CS101',2);
/*!40000 ALTER TABLE `labschedule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `maintenance`
--

DROP TABLE IF EXISTS `maintenance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenance` (
  `id` int NOT NULL,
  `computerId` varchar(10) DEFAULT NULL,
  `reportedBy` int DEFAULT NULL,
  `issue` varchar(255) DEFAULT NULL,
  `status` varchar(10) NOT NULL,
  `date` date NOT NULL,
  `assignedTo` int DEFAULT NULL,
  `resolvedBy` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `computerId` (`computerId`),
  KEY `reportedBy` (`reportedBy`),
  KEY `assignedTo` (`assignedTo`),
  KEY `resolvedBy` (`resolvedBy`),
  CONSTRAINT `maintenance_ibfk_1` FOREIGN KEY (`computerId`) REFERENCES `computers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `maintenance_ibfk_2` FOREIGN KEY (`reportedBy`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `maintenance_ibfk_3` FOREIGN KEY (`assignedTo`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `maintenance_ibfk_4` FOREIGN KEY (`resolvedBy`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `maintenance`
--

LOCK TABLES `maintenance` WRITE;
/*!40000 ALTER TABLE `maintenance` DISABLE KEYS */;
INSERT INTO `maintenance` VALUES (1,'L1-C03',2,'Monitor not working','resolved','2025-10-01',4,1),(2,'L2-C05',1,'CPU fan broken','resolved','2025-10-01',5,5),(3,'L3-C10',2,'codeblocks is not installed','pending','2025-10-13',NULL,NULL),(4,'L1-C02',13,'operating system corrupted','resolved','2025-11-14',4,1),(5,'L1-C01',2,'mouse is not workng','resolved','2025-11-14',NULL,1);
/*!40000 ALTER TABLE `maintenance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin123','admin','Admin User'),(2,'teacher1','teacher123','teacher','Teacher1'),(3,'teacher2','teacher123','teacher','Teacher2'),(4,'LA1','la123','lab_assistant','Lab assistant1'),(5,'LA2','la123','lab_assistant','Lab assistant2'),(6,'student1','student123','student','Student1'),(7,'student2','student123','student','Student2'),(8,'student3','student123','student','Student3'),(9,'student4','student123','student','Student4'),(10,'student5','student123','student','Student5'),(11,'student6','student123','student','Student6'),(12,'vivek patil','111','student','vivek patil'),(13,'aamir52','1234','teacher','52axb9'),(14,'gaurav','gaurav123','teacher','gaurav123');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-16 23:50:00
