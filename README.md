# Système de gestion de présence par QR Code et géolocalisation

## Description
Ce projet a pour objectif de développer une application web permettant de gérer automatiquement la présence des étudiants à l’université. 
Le système repose sur l’utilisation de **QR codes dynamiques**, de la **géolocalisation**, et d’un **selfie de vérification (liveness check)** afin de garantir que chaque présence enregistrée soit authentique et fiable.

## Objectifs
- Automatiser et sécuriser l’enregistrement de la présence des étudiants. 
- Éviter les fraudes telles que le prêt de téléphone entre étudiants. 
- Fournir une interface intuitive pour les enseignants, étudiants et administrateurs. 
- Générer des statistiques précises sur la fréquentation et l’assiduité.

## Rôles des utilisateurs
- **Étudiant** : scanner le QR code du cours, valider sa présence par selfie et consulter son historique. 
- **Enseignant** : générer les QR codes, visualiser les présences en temps réel et signaler les anomalies. 
- **Administrateur** : gérer les utilisateurs, les cours, les statistiques et assurer la supervision générale du système.

## Fonctionnalités principales
- Scan de QR code dynamique pour chaque séance. 
- Validation de la présence avec géolocalisation. 
- Vérification par selfie instantané (liveness). 
- Tableau de bord pour les enseignants et l’administration. 
- Gestion des utilisateurs et des cours. 

## Sécurité et confidentialité
Les données de géolocalisation et les photos sont utilisées uniquement à des fins de vérification de présence. 
Elles sont **stockées temporairement** et **supprimées automatiquement** après vérification afin de respecter la vie privée des utilisateurs.

## Technologies envisagées
- **Frontend** : React.js / Vite 
- **Backend** : Node.js / Express.js 
- **Base de données** : MySQL ou PG
- **Authentification** : JWT ou Session 
- **Géolocalisation et QR code** : APIs natives et bibliothèques open source 

---

> Ce projet vise à moderniser la gestion des présences universitaires grâce à une approche intelligente, sécurisée et adaptée au contexte académique.
