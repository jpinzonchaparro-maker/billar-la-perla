-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: billar_la_perla_v2
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `detalle_consumos`
--

DROP TABLE IF EXISTS `detalle_consumos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_consumos` (
  `id_detalle` int NOT NULL AUTO_INCREMENT,
  `id_sesion` int NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad` int NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `fk_detalle_sesiones` (`id_sesion`),
  KEY `fk_detalle_productos` (`id_producto`),
  CONSTRAINT `fk_detalle_productos` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  CONSTRAINT `fk_detalle_sesiones` FOREIGN KEY (`id_sesion`) REFERENCES `sesiones` (`id_sesion`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_consumos`
--

LOCK TABLES `detalle_consumos` WRITE;
/*!40000 ALTER TABLE `detalle_consumos` DISABLE KEYS */;
INSERT INTO `detalle_consumos` VALUES (1,1,2,2,5000.00,10000.00),(2,1,6,1,2000.00,2000.00),(3,2,1,2,3000.00,6000.00),(4,2,8,1,10000.00,10000.00),(6,5,3,3,2000.00,6000.00),(7,11,3,5,2000.00,10000.00),(8,12,5,5,2500.00,12500.00),(9,15,10,3,2000.00,6000.00),(10,15,3,4,2000.00,8000.00),(11,16,2,3,5000.00,15000.00),(12,17,5,2,2500.00,5000.00),(13,19,2,1,5000.00,5000.00),(14,20,8,3,10000.00,30000.00),(15,21,6,4,2000.00,8000.00),(17,22,2,2,5000.00,10000.00),(19,23,2,2,5000.00,10000.00);
/*!40000 ALTER TABLE `detalle_consumos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `facturas`
--

DROP TABLE IF EXISTS `facturas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `facturas` (
  `id_factura` int NOT NULL AUTO_INCREMENT,
  `id_sesion` int NOT NULL,
  `fecha_factura` datetime NOT NULL,
  `minutos_jugados` int NOT NULL,
  `tarifa_hora` decimal(10,2) NOT NULL,
  `valor_tiempo` decimal(10,2) NOT NULL,
  `subtotal_consumos` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `metodo_pago` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id_factura`),
  UNIQUE KEY `id_sesion` (`id_sesion`),
  CONSTRAINT `fk_facturas_sesiones` FOREIGN KEY (`id_sesion`) REFERENCES `sesiones` (`id_sesion`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `facturas`
--

LOCK TABLES `facturas` WRITE;
/*!40000 ALTER TABLE `facturas` DISABLE KEYS */;
INSERT INTO `facturas` VALUES (1,1,'2026-12-17 18:11:07',80,8000.00,10700.00,12000.00,22700.00,NULL),(2,2,'2026-12-17 18:29:39',6,8000.00,800.00,16000.00,16800.00,NULL),(3,3,'2026-12-18 12:14:20',911,8000.00,121500.00,0.00,121500.00,NULL),(4,4,'2026-12-18 12:24:58',8,8000.00,1100.00,0.00,1100.00,NULL),(5,5,'2026-12-18 16:58:59',11,8000.00,1500.00,6000.00,7500.00,NULL),(6,6,'2026-12-18 17:08:18',0,8000.00,0.00,0.00,0.00,NULL),(7,7,'2026-12-18 17:09:03',0,8000.00,0.00,0.00,0.00,NULL),(8,8,'2026-12-18 17:09:15',0,8000.00,0.00,0.00,0.00,NULL),(9,9,'2026-12-18 17:22:01',3,8000.00,400.00,0.00,400.00,NULL),(10,10,'2026-12-18 17:22:06',2,8000.00,300.00,0.00,300.00,NULL),(11,11,'2026-12-18 17:49:09',1,8000.00,100.00,10000.00,10100.00,NULL),(12,12,'2026-12-18 20:31:26',20,8000.00,2700.00,12500.00,15200.00,NULL),(13,13,'2026-12-18 21:18:25',4,8000.00,500.00,0.00,500.00,NULL),(14,14,'2026-12-18 22:34:05',59,8000.00,7900.00,0.00,7900.00,NULL),(15,15,'2026-12-18 22:58:04',13,8000.00,1700.00,14000.00,15700.00,NULL),(16,16,'2026-12-18 23:03:30',4,8000.00,500.00,15000.00,15500.00,NULL),(17,17,'2026-12-19 11:18:40',729,8000.00,97200.00,5000.00,102200.00,NULL),(18,18,'2026-12-19 11:24:56',0,8000.00,0.00,0.00,0.00,NULL),(19,19,'2026-12-19 11:56:04',21,8000.00,2800.00,5000.00,7800.00,NULL),(20,20,'2026-12-19 12:21:54',12,8000.00,1600.00,30000.00,31600.00,NULL),(21,21,'2026-12-19 13:58:41',0,8000.00,0.00,8000.00,8000.00,NULL),(22,22,'2026-12-19 19:43:24',6,8000.00,800.00,10000.00,10800.00,NULL),(23,23,'2026-12-19 20:31:56',23,8000.00,3100.00,10000.00,13100.00,NULL);
/*!40000 ALTER TABLE `facturas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mesas`
--

DROP TABLE IF EXISTS `mesas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mesas` (
  `id_mesa` int NOT NULL AUTO_INCREMENT,
  `numero_mesa` int NOT NULL,
  `estado` enum('Libre','Ocupada') NOT NULL DEFAULT 'Libre',
  `precio_hora` decimal(10,2) NOT NULL DEFAULT '8000.00',
  PRIMARY KEY (`id_mesa`),
  UNIQUE KEY `numero_mesa` (`numero_mesa`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mesas`
--

LOCK TABLES `mesas` WRITE;
/*!40000 ALTER TABLE `mesas` DISABLE KEYS */;
INSERT INTO `mesas` VALUES (1,1,'Libre',8000.00),(2,2,'Libre',8000.00),(3,3,'Libre',8000.00),(4,4,'Libre',8000.00),(5,5,'Libre',8000.00),(6,6,'Libre',8000.00);
/*!40000 ALTER TABLE `mesas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id_producto` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `categoria` varchar(50) DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `estado` enum('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
  PRIMARY KEY (`id_producto`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES (1,'Gaseosa','Bebidas',3000.00,'Activo'),(2,'Cerveza','Bebidas',5000.00,'Activo'),(3,'Agua','Bebidas',2000.00,'Activo'),(4,'Jugo natural','Bebidas',4000.00,'Activo'),(5,'Café','Bebidas',2500.00,'Activo'),(6,'Empanada','Comidas',2000.00,'Activo'),(7,'Perro caliente','Comidas',6000.00,'Activo'),(8,'Hamburguesa','Comidas',10000.00,'Activo'),(9,'Papas fritas','Snacks',5000.00,'Activo'),(10,'Maní','Snacks',2000.00,'Activo');
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesiones`
--

DROP TABLE IF EXISTS `sesiones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sesiones` (
  `id_sesion` int NOT NULL AUTO_INCREMENT,
  `id_mesa` int NOT NULL,
  `nombre_cliente` varchar(100) NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `minutos_jugados` int NOT NULL DEFAULT '0',
  `tarifa_hora` decimal(10,2) NOT NULL DEFAULT '8000.00',
  `valor_tiempo` decimal(10,2) NOT NULL DEFAULT '0.00',
  `estado` enum('Activa','Finalizada') NOT NULL DEFAULT 'Activa',
  PRIMARY KEY (`id_sesion`),
  KEY `fk_sesiones_mesas` (`id_mesa`),
  CONSTRAINT `fk_sesiones_mesas` FOREIGN KEY (`id_mesa`) REFERENCES `mesas` (`id_mesa`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesiones`
--

LOCK TABLES `sesiones` WRITE;
/*!40000 ALTER TABLE `sesiones` DISABLE KEYS */;
INSERT INTO `sesiones` VALUES (1,1,'Juan','2026-12-17 16:50:08','2026-12-17 18:11:07',80,8000.00,10700.00,'Finalizada'),(2,2,'Carlos','2026-12-17 18:22:47','2026-12-17 18:29:39',6,8000.00,800.00,'Finalizada'),(3,6,'Cliente Prueba','2026-12-17 21:02:28','2026-12-18 12:14:20',911,8000.00,121500.00,'Finalizada'),(4,6,'diego','2026-12-18 12:16:14','2026-12-18 12:24:58',8,8000.00,1100.00,'Finalizada'),(5,1,'Juan David','2026-12-18 16:47:42','2026-12-18 16:58:59',11,8000.00,1500.00,'Finalizada'),(6,2,'Carolina123','2026-12-18 17:08:02','2026-12-18 17:08:18',0,8000.00,0.00,'Finalizada'),(7,2,'diego#%','2026-12-18 17:08:38','2026-12-18 17:09:03',0,8000.00,0.00,'Finalizada'),(8,2,'#','2026-12-18 17:09:11','2026-12-18 17:09:15',0,8000.00,0.00,'Finalizada'),(9,2,'david','2026-12-18 17:18:52','2026-12-18 17:22:01',3,8000.00,400.00,'Finalizada'),(10,4,'jhon','2026-12-18 17:20:02','2026-12-18 17:22:06',2,8000.00,300.00,'Finalizada'),(11,5,'david','2026-12-18 17:47:41','2026-12-18 17:49:09',1,8000.00,100.00,'Finalizada'),(12,1,'david','2026-12-18 20:11:21','2026-12-18 20:31:26',20,8000.00,2700.00,'Finalizada'),(13,1,'david','2026-12-18 21:14:21','2026-12-18 21:18:25',4,8000.00,500.00,'Finalizada'),(14,1,'diego','2026-12-18 21:34:43','2026-12-18 22:34:05',59,8000.00,7900.00,'Finalizada'),(15,1,'juan','2026-12-18 22:44:39','2026-12-18 22:58:04',13,8000.00,1700.00,'Finalizada'),(16,1,'juan','2026-12-18 22:59:03','2026-12-18 23:03:30',4,8000.00,500.00,'Finalizada'),(17,1,'david','2026-12-18 23:08:46','2026-12-19 11:18:40',729,8000.00,97200.00,'Finalizada'),(18,1,'a','2026-12-19 11:24:53','2026-12-19 11:24:56',0,8000.00,0.00,'Finalizada'),(19,1,'b','2026-12-19 11:34:40','2026-12-19 11:56:04',21,8000.00,2800.00,'Finalizada'),(20,1,'a','2026-12-19 12:09:50','2026-12-19 12:21:54',12,8000.00,1600.00,'Finalizada'),(21,1,'diego','2026-12-19 13:57:52','2026-12-19 13:58:41',0,8000.00,0.00,'Finalizada'),(22,1,'Juan','2026-12-19 19:36:51','2026-12-19 19:43:24',6,8000.00,800.00,'Finalizada'),(23,1,'Juan','2026-12-19 20:08:12','2026-12-19 20:31:56',23,8000.00,3100.00,'Finalizada');
/*!40000 ALTER TABLE `sesiones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `contrasena` varchar(255) NOT NULL,
  `estado` enum('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `usuario` (`usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Administrador','admin','$2a$10$xViP4u.VlQmou/aD06xsf.VoGd/gu8Fn8dR6C6aMnt3IsoqX3M32u','Activo');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-21 17:22:01
