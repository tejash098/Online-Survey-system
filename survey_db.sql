
--
-- Database: `survey_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `assigned_cities` (
  `id` int(11) NOT NULL,
  `supervisor_id` int(11) DEFAULT NULL,
  `city_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `assigned_cities` (`id`, `supervisor_id`, `city_name`) VALUES
(7, 4, 'Patna'),
(8, 4, 'Sasaram'),
(9, 4, 'Buxar');

CREATE TABLE `supervisors` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `supervisors` (`id`, `name`, `email`, `username`, `password`) VALUES
(4, 'Supervisor1', 'supervisor1@mail.com', 'Supervisor1', '$2b$10$kTaJ4gZyg1flnkteXuGvRe9xGjuIL4bcaKwoHxW9F/lCuW2ZiwEoG');

CREATE TABLE `surveyors` (
  `id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `supervisor_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `surveyors` (`id`, `name`, `email`, `username`, `password`, `supervisor_id`) VALUES
(3, 'Surveyor1', 'Surveyor1@mail.com', 'Surveyor1', '$2b$10$NB5OrNnrt1V6yEh1EAseKuKsm3Gz1qIrmRa9EL9bMvJArqmP1MBWm', 4);



CREATE TABLE `surveyor_cities` (
  `id` int(11) NOT NULL,
  `surveyor_id` int(11) DEFAULT NULL,
  `city_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `surveyor_cities` (`id`, `surveyor_id`, `city_name`) VALUES
(4, 3, 'Patna');



CREATE TABLE `surveys` (
  `id` int(11) NOT NULL,
  `surveyor_id` int(11) DEFAULT NULL,
  `city_name` varchar(255) DEFAULT NULL,
  `cleanliness` text DEFAULT NULL,
  `visiting_places` text DEFAULT NULL,
  `population` text DEFAULT NULL,
  `status` enum('Pending','Approved','Returned') DEFAULT 'Pending',
  `improving_comment` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `surveys` (`id`, `surveyor_id`, `city_name`, `cleanliness`, `visiting_places`, `population`, `status`, `improving_comment`) VALUES
(2, 3, 'Patna', 'good', 'gandhi maidan', '5000000', 'Approved', NULL),
(3, 3, 'Patna', 'good', 'golghar', '54554343', 'Returned', 'verify again');

ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`);

ALTER TABLE `assigned_cities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `supervisor_id` (`supervisor_id`);

ALTER TABLE `supervisors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`);

ALTER TABLE `surveyors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `supervisor_id` (`supervisor_id`);

ALTER TABLE `surveyor_cities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `surveyor_id` (`surveyor_id`);

ALTER TABLE `surveys`
  ADD PRIMARY KEY (`id`),
  ADD KEY `surveyor_id` (`surveyor_id`);

ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `assigned_cities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

ALTER TABLE `supervisors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `surveyors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `surveyor_cities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `surveys`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `assigned_cities`
  ADD CONSTRAINT `assigned_cities_ibfk_1` FOREIGN KEY (`supervisor_id`) REFERENCES `supervisors` (`id`) ON DELETE CASCADE;

ALTER TABLE `surveyors`
  ADD CONSTRAINT `surveyors_ibfk_1` FOREIGN KEY (`supervisor_id`) REFERENCES `supervisors` (`id`) ON DELETE CASCADE;

ALTER TABLE `surveyor_cities`
  ADD CONSTRAINT `surveyor_cities_ibfk_1` FOREIGN KEY (`surveyor_id`) REFERENCES `surveyors` (`id`) ON DELETE CASCADE;

ALTER TABLE `surveys`
  ADD CONSTRAINT `surveys_ibfk_1` FOREIGN KEY (`surveyor_id`) REFERENCES `surveyors` (`id`) ON DELETE CASCADE;
COMMIT;

