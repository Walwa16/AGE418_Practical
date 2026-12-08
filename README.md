INTEGRATED SENTINEL-1 AND SENTINEL-2 REMOTE SENSING FOR ASSESSING SEASONAL CROPPING PATTERNS, VEGETATION DYNAMICS, AND CLIMATE-CROP INTERACTIONS IN KONDOA AND BAHI DISTRICTS, DODOMA REGION, TANZANIA (2016–2026)

1. Project Information

Institution: Sokoine University of Agriculture (SUA)
School: School of Engineering and Technology
Department: Agricultural Engineering
Course Code: AGE 418
Course Title: Sensors and Controls for Precision Agriculture
Academic Year: 2026/2027
Practical Assignment: 1

Student Name: Walwa Walwa Kusekwa
Registration Number: AGE/D/2023/0059
Course Instructor: Dr. Fue

2. Project Overview

This project uses satellite remote sensing and climate datasets to investigate seasonal cropping patterns, vegetation dynamics, and climate–vegetation interactions in Kondoa and Bahi Districts, Dodoma Region, Tanzania.

The analysis integrates Sentinel-1 Synthetic Aperture Radar (SAR), Sentinel-2 optical satellite imagery, CHIRPS rainfall data, and ERA5-Land climate data within the Google Earth Engine (GEE) platform.

The study covers the period from 2016 to 2026. Sentinel-1 data are used to examine radar backscatter characteristics, while Sentinel-2 imagery is used to assess vegetation conditions through the Normalized Difference Vegetation Index (NDVI).

Rainfall and soil moisture information are integrated with vegetation observations to investigate relationships between climate conditions and vegetation changes.

The project also includes spatial analysis, time-series analysis, statistical summaries, maps, charts, and exported datasets.

Note: Sentinel-2 analysis begins in 2017 because the Sentinel-2 archive is not available for the entire 2016–2026 study period. The 2026 results are incomplete and should be interpreted accordingly.

3. Study Area

The study focuses on two districts in Dodoma Region, central Tanzania:

Kondoa District

Bahi District

The study area contains 51 wards:

Kondoa: 29 wards

Bahi: 22 wards

The combined study area covers approximately 11,516.141 km².

The districts are located in a semi-arid environment where agricultural production is strongly influenced by seasonal rainfall and variations in soil moisture.

4. Project Objectives

General Objective

To assess seasonal cropping patterns, vegetation dynamics, and climate–crop interactions in Kondoa and Bahi Districts using integrated Sentinel-1, Sentinel-2, and climate datasets.

Specific Objectives

To characterize the study area using ward-level administrative boundaries and spatial analysis.

To acquire and process Sentinel-1 and Sentinel-2 satellite imagery.

To analyse vegetation conditions and their seasonal and annual variations using NDVI.

To investigate rainfall and climate variability across the study period.

To examine relationships between vegetation conditions, rainfall, temperature, and soil moisture.

To produce maps, charts, statistical summaries, and datasets to support agricultural and environmental monitoring.

5. Datasets Used

Dataset

Data Source

Application

Sentinel-1 SAR

COPERNICUS/S1_GRD

Radar backscatter analysis

Sentinel-2 Surface Reflectance

COPERNICUS/S2_SR_HARMONIZED

Vegetation monitoring and NDVI

CHIRPS Daily Rainfall

UCSB-CHG/CHIRPS/DAILY

Rainfall analysis

ERA5-Land Daily Aggregated

ECMWF/ERA5_LAND/DAILY_AGGR

Temperature and soil moisture analysis

Administrative Ward Boundaries

Study area asset in Google Earth Engine

Spatial analysis and district comparisons

Main Analysis Variables

Sentinel-1 VV and VH backscatter.

Sentinel-2 NDVI.

Rainfall.

Air temperature.

Surface soil moisture.

Deeper soil moisture.

6. Tools and Technologies

The project uses:

Google Earth Engine (GEE) for satellite data processing and analysis.

JavaScript for Google Earth Engine scripts.

GitHub for version control, code storage, and project documentation.

CSV files for statistical outputs and tabular results.

GeoTIFF files for raster maps and processed satellite products.

Shapefiles for administrative boundaries and spatial data.

7. Analysis Workflow

The project follows these main processing stages:

Study area definition and ward-level spatial characterization.

Satellite and climate dataset acquisition.

Sentinel-1 radar data processing.

Sentinel-2 optical data processing and NDVI calculation.

Seasonal and annual vegetation analysis.

Rainfall and climate variability analysis.

Vegetation and soil moisture analysis.

Integrated climate–vegetation relationship analysis.

Exporting maps, tables, and statistical results.

Preparation of the final technical report.

8. Repository Structure

The repository is organized into the following folders:

AGE418_Practical_Assignment_1/
│
├── README.md
│
├── gee_scripts/
│   ├── 01_Study_Area_Characterisation.js
│   ├── 02_Data_Acquisition_Preprocessing.js
│   ├── 03_Vegetation_Indices.js
│   ├── 04_Seasonal_Vegetation_Dynamics.js
│   ├── 05_Climate_Variability.js
│   ├── 06_Vegetation_Moisture_Stress.js
│   └── 07_Integrated_Climate_Vegetation.js
│
├── figures/
│
├── tables/
│
├── outputs/
│   ├── sentinel1/
│   ├── ndvi/
│   ├── tables/
│   └── study_area/
│
└── report/
    └── AGE418_Final_Report.pdf

Note: The folder and script names above describe the intended organization. Adjust them to match the actual files uploaded to this repository.

9. Expected Outputs

The repository contains or is intended to contain:

Sentinel-1 radar imagery and annual raster outputs.

Sentinel-2 NDVI maps and annual raster outputs.

Monthly and annual NDVI statistics.

Seasonal vegetation summaries.

Rainfall and climate statistics.

Climate–vegetation correlation results.

Lagged climate–NDVI analysis results.

Ward-level and district-level spatial datasets.

Maps, figures, and charts.

Final AGE 418 practical assignment report.

10. Important Data and Analysis Limitations

Sentinel-2 analysis covers 2017–2026, while Sentinel-1 analysis covers 2016–2026.

The 2026 observations are incomplete and do not represent a full year.

Climate–vegetation correlations indicate statistical relationships but do not establish causation.

Satellite-derived vegetation observations should not be treated as direct measurements of crop yield.

The results are subject to satellite data availability, cloud contamination, spatial resolution, and processing limitations.

11. Reproducing the Analysis

To reproduce the analysis:

Open the Google Earth Engine Code Editor.

Sign in using an account with access to Google Earth Engine.

Import or copy the JavaScript scripts from the gee_scripts folder.

Ensure that the study area asset is available in your GEE account.

Update the asset path in the scripts if necessary.

Run the scripts in the appropriate processing order.

Review the generated maps, charts, and console outputs.

Export the required raster and tabular datasets.

Compare the generated outputs with the results documented in the final report.

Study area asset used in this project:

projects/vegetation-analysis-dodoma/assets/study_area_wards

Access to this asset may require permission from its owner.

12. Academic Purpose

This repository was developed as part of the AGE 418: Sensors and Controls for Precision Agriculture practical assignment at Sokoine University of Agriculture.

It demonstrates the application of satellite remote sensing, geospatial analysis, climate datasets, and statistical methods in agricultural and environmental monitoring.

13. Author

Walwa Walwa Kusekwa
BSc Agricultural Engineering
Sokoine University of Agriculture
Department of Agricultural Engineering
Academic Year: 2026/2027

14. References

European Space Agency (ESA). Sentinel-1 and Sentinel-2 mission documentation.

Google Earth Engine. Earth Engine Data Catalog and developer documentation.

Funk, C., et al. (2015). The Climate Hazards Infrared Precipitation with Stations (CHIRPS) dataset.

Muñoz-Sabater, J., et al. (2021). ERA5-Land: A state-of-the-art global reanalysis dataset for land applications.

Rouse, J. W., et al. (1974). Monitoring vegetation systems in the Great Plains with ERTS.

Sokoine University of Agriculture (SUA)
AGE 418 – Sensors and Controls for Precision Agriculture
Practical Assignment 1 – 2026/2027
