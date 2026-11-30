-- Create the Library database if not exists and use it
CREATE DATABASE IF NOT EXISTS Library;
USE Library;


CREATE TABLE Student (
    StNum VARCHAR(40) NOT NULL PRIMARY KEY, 
    FName VARCHAR(40) NOT NULL, 
    LName VARCHAR(40) NOT NULL, 
    Age INT NOT NULL, 
    Telephone VARCHAR(40) NOT NULL,
    Email VARCHAR(40) NOT NULL,
    Addres VARCHAR(40) NOT NULL
);

INSERT INTO Student (StNum, FName, LName, Age, Telephone, Email, Addres) VALUES
('DA2G93D', 'Given1', 'Example1', 26, '000-0000000', 'training-01@example.invalid', 'Sample address 1'),
('K88ZP8O', 'Given2', 'Example2', 25, '000-0000000', 'training-02@example.invalid', 'Sample address 2'),
('W6T5WZG', 'Given3', 'Example3', 29, '000-0000000', 'training-03@example.invalid', 'Sample address 3'),
('PTQY0BQ', 'Given4', 'Example4', 27, '000-0000000', 'training-04@example.invalid', 'Sample address 4'),
('F62FDT84', 'Given5', 'Example5', 26, '000-0000000', 'training-05@example.invalid', 'Sample address 5');


CREATE TABLE Book (
    ISBN VARCHAR(40) NOT NULL PRIMARY KEY, 
    Title VARCHAR(60) NOT NULL, 
    Author VARCHAR(40) NOT NULL, 
    ShelfNum VARCHAR(40) NOT NULL, 
    NumOfCopies INT NOT NULL
);

INSERT INTO Book (ISBN, Title, Author, ShelfNum, NumOfCopies) VALUES
('F-0055-G', 'De kommer att drunkna i sina mödrars tårar', 'Johannes Anyuru', 'PER-5', 4),
('A-0080-Z', 'Folk med ångest', 'Fredrik Backman', 'PER-5', 4),
('H-0037-M', 'Välkommen till Amerika', 'Linda Boström Knausgård', 'SEM-1', 4),
('A-0030-B', 'Silvervägen', 'Stina Jackson', 'PIN-4', 5),
('C-0050-K', 'Drömfakulteten', 'Sara Stridsberg', 'PAS-3', 4),
('H-0082-M', 'Inlandet', 'Elin Willows', 'NAM-8', 5);


CREATE TABLE BookLease (
    LeaseNumber INT NOT NULL PRIMARY KEY, 
    ISBN VARCHAR(40) NOT NULL, 
    StNum VARCHAR(40) NOT NULL, 
    StartDate DATE NOT NULL, 
    LeaseInDays INT NOT NULL,
    DateReturned DATE,
    FOREIGN KEY (ISBN) REFERENCES Book(ISBN),
    FOREIGN KEY (StNum) REFERENCES Student(StNum)
);

INSERT INTO BookLease (LeaseNumber, ISBN, StNum, StartDate, LeaseInDays, DateReturned) VALUES
(1, 'F-0055-G', 'PTQY0BQ', '2020-06-10', 10, '2020-06-20'),
(2, 'C-0050-K', 'K88ZP8O', '2020-06-10', 8, '2020-06-18'),
(3, 'A-0080-Z', 'DA2G93D', '2020-11-10', 25, '2020-12-10'),
(4, 'F-0055-G', 'DA2G93D', '2020-11-10', 25, '2020-12-10'),
(5, 'A-0030-B', 'K88ZP8O', '2019-11-03', 24, '2019-11-27'),
(6, 'H-0037-M', 'W6T5WZG', '2021-12-10', 25, NULL),
(7, 'C-0050-K', 'PTQY0BQ', '2021-12-10', 30, NULL),
(8, 'H-0037-M', 'DA2G93D', '2019-05-05', 15, '2019-05-06'),
(9, 'A-0080-Z', 'PTQY0BQ', '2021-12-05', 5, NULL),
(10, 'F-0055-G', 'W6T5WZG', '2021-12-03', 10, NULL);

SELECT * FROM BookLease;

SELECT * FROM Book;
