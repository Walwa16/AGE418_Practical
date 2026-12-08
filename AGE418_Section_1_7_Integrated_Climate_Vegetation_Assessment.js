// ====================================================================
// AGE 418: SENSORS AND CONTROLS FOR PRECISION AGRICULTURE
// SECTION 1.7: MULTI-YEAR INTEGRATED CLIMATE-VEGETATION ANALYSIS
//
// Study Area: Kondoa and Bahi Districts, Dodoma, Tanzania
// Analysis Period: 2017–2026
// Author: W. W. Kusekwa
//
// PROCESSING APPROACH:
// Each year is processed independently using a sequential loop.
//
// 2017–2025: January–December
// 2026: January–November (incomplete year)
//
// OUTPUTS:
// 10 yearly monthly-data CSV files
// 10 yearly correlation CSV files
// Total: 20 export tasks
//
// Spatial scale: 11,000 metres
// ====================================================================


// ====================================================================
// STEP 1: GENERAL ANALYSIS SETTINGS
// ====================================================================

var FIRST_YEAR = 2017;
var LAST_YEAR = 2026;

var SCALE = 11000;

var EXPORT_FOLDER =
    'AGE418_1.7_MultiYear_Integrated_Climate_Vegetation';

var STUDY_ASSET =
    'projects/vegetation-analysis-dodoma/assets/study_area_wards';


// ====================================================================
// STEP 2: LOAD AND PREPARE THE STUDY AREA
// ====================================================================

var wards = ee.FeatureCollection(STUDY_ASSET);

var kondoaWards = wards.filter(
    ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahiWards = wards.filter(
    ee.Filter.eq('DISTRICT', 'Bahi')
);


// Create one feature for each district.

var districts = ee.FeatureCollection([

    ee.Feature(
        kondoaWards.geometry(),
        { DISTRICT: 'Kondoa' }
    ),

    ee.Feature(
        bahiWards.geometry(),
        { DISTRICT: 'Bahi' }
    )

]);

var studyArea = districts.geometry();


// Display study area.

Map.centerObject(studyArea, 8);

Map.addLayer(
    kondoaWards,
    { color: 'red' },
    'Kondoa Wards'
);

Map.addLayer(
    bahiWards,
    { color: 'blue' },
    'Bahi Wards'
);


// Print study area information.

print('================================================');
print('SECTION 1.7: MULTI-YEAR STUDY AREA');
print('================================================');

print('Total wards:', wards.size());

print('Kondoa wards:', kondoaWards.size());

print('Bahi wards:', bahiWards.size());

print('First analysis year:', FIRST_YEAR);

print('Last analysis year:', LAST_YEAR);

print('Spatial analysis scale:', SCALE, 'metres');


// ====================================================================
// STEP 3: PEARSON CORRELATION FUNCTION
// ====================================================================

function calculateCorrelation(
    data,
    districtName,
    xProperty,
    yProperty,
    relationshipName,
    analysisYear
) {

    // Select records belonging to the specified district
    // and remove records with missing values.

    var validData = data
        .filter(
            ee.Filter.eq('DISTRICT', districtName)
        )
        .filter(
            ee.Filter.notNull([
                xProperty,
                yProperty
            ])
        );

    var numberOfPairs = validData.size();


    // Calculate Pearson correlation.

    var correlationResult = validData.reduceColumns({

        reducer: ee.Reducer.pearsonsCorrelation(),

        selectors: [
            xProperty,
            yProperty
        ]

    });


    // Return null when fewer than two valid pairs exist.

    var correlation = ee.Algorithms.If(
        numberOfPairs.gte(2),
        correlationResult.get('correlation'),
        null
    );

    var pValue = ee.Algorithms.If(
        numberOfPairs.gte(2),
        correlationResult.get('p-value'),
        null
    );


    return ee.Feature(null, {

        YEAR: analysisYear,

        DISTRICT: districtName,

        RELATIONSHIP: relationshipName,

        X_VARIABLE: xProperty,

        Y_VARIABLE: yProperty,

        SAMPLE_SIZE: numberOfPairs,

        PEARSON_CORRELATION: correlation,

        P_VALUE: pValue

    });

}


// ====================================================================
// STEP 4: FUNCTION FOR PROCESSING ONE YEAR
// ====================================================================

function processYear(analysisYear) {

    print('');

    print('================================================');

    print('PROCESSING YEAR:', analysisYear);

    print('================================================');


    // Determine the number of months.

    // 2017–2025: 12 months.
    // 2026: 11 months.

    var monthCount = analysisYear === 2026 ? 11 : 12;


    // ---------------------------------------------------------------
    // CORRECTED DATE CALCULATION
    // ---------------------------------------------------------------

    var startDate = ee.Date.fromYMD(
        analysisYear,
        1,
        1
    );

    // Advance the start date by the number of months.
    // This avoids the invalid month 13 error.

    var endDate = startDate.advance(
        monthCount,
        'month'
    );


    print('Analysis year:', analysisYear);

    print('Monthly periods:', monthCount);

    print('Analysis start:', startDate);

    print('Analysis end:', endDate);

    print('Analysis scale:', SCALE, 'metres');


    // =================================================================
    // STEP 5: LOAD SATELLITE AND CLIMATE DATA
    // =================================================================


    // ---------------------------------------------------------------
    // STEP 5A: SENTINEL-2 DATA
    // ---------------------------------------------------------------

    var sentinel2 = ee.ImageCollection(
        'COPERNICUS/S2_SR_HARMONIZED'
    )
        .filterBounds(studyArea)
        .filterDate(startDate, endDate)
        .filter(
            ee.Filter.lt(
                'CLOUDY_PIXEL_PERCENTAGE',
                80
            )
        );

    print(
        'Sentinel-2 image count for ' + analysisYear,
        sentinel2.size()
    );


    // ---------------------------------------------------------------
    // STEP 5B: CHIRPS RAINFALL DATA
    // ---------------------------------------------------------------

    var chirps = ee.ImageCollection(
        'UCSB-CHG/CHIRPS/DAILY'
    )
        .filterBounds(studyArea)
        .filterDate(startDate, endDate);

    print(
        'CHIRPS daily image count for ' + analysisYear,
        chirps.size()
    );


    // ---------------------------------------------------------------
    // STEP 5C: ERA5-LAND CLIMATE DATA
    // ---------------------------------------------------------------

    var era5 = ee.ImageCollection(
        'ECMWF/ERA5_LAND/DAILY_AGGR'
    )
        .filterBounds(studyArea)
        .filterDate(startDate, endDate)
        .select([

            'temperature_2m',

            'temperature_2m_min',

            'temperature_2m_max',

            'volumetric_soil_water_layer_1',

            'volumetric_soil_water_layer_2'

        ]);

    print(
        'ERA5-Land daily image count for ' + analysisYear,
        era5.size()
    );


    // =================================================================
    // STEP 6: MONTHLY VEGETATION AND CLIMATE ANALYSIS
    // =================================================================

    var months = ee.List.sequence(
        1,
        monthCount
    );


    // Process each month independently.

    var monthlyCollections = months.map(function (month) {

        month = ee.Number(month);


        // Calculate monthly dates.

        var monthStart = ee.Date.fromYMD(
            analysisYear,
            month,
            1
        );

        var monthEnd = monthStart.advance(
            1,
            'month'
        );


        // -----------------------------------------------------------
        // STEP 6A: SENTINEL-2 NDVI
        // -----------------------------------------------------------

        var monthlyS2 = sentinel2.filterDate(
            monthStart,
            monthEnd
        );


        // Calculate NDVI after cloud masking.

        var ndviCollection = monthlyS2.map(
            function (image) {

                var scl = image.select('SCL');


                // Exclude cloud shadow, clouds, cirrus and snow.

                var cloudMask = scl.neq(3)
                    .and(scl.neq(8))
                    .and(scl.neq(9))
                    .and(scl.neq(10))
                    .and(scl.neq(11));


                // Calculate NDVI.

                var ndvi = image
                    .normalizedDifference([
                        'B8',
                        'B4'
                    ])
                    .rename('NDVI')
                    .updateMask(cloudMask);


                return ndvi.copyProperties(
                    image,
                    ['system:time_start']
                );

            }
        );


        // Create an empty masked NDVI image.
        // This handles months without usable Sentinel-2 images.

        var emptyNDVI = ee.Image.constant(0)
            .rename('NDVI')
            .updateMask(
                ee.Image.constant(0)
            );


        // Calculate monthly median NDVI.

        var monthlyNDVI = ee.Image(
            ee.Algorithms.If(

                ndviCollection.size().gt(0),

                ndviCollection.median(),

                emptyNDVI

            )
        );


        // -----------------------------------------------------------
        // STEP 6B: MONTHLY RAINFALL
        // -----------------------------------------------------------

        var monthlyRainfall = chirps
            .filterDate(
                monthStart,
                monthEnd
            )
            .sum()
            .rename('Rainfall');


        // -----------------------------------------------------------
        // STEP 6C: MONTHLY ERA5-LAND VARIABLES
        // -----------------------------------------------------------

        var monthlyERA5 = era5
            .filterDate(
                monthStart,
                monthEnd
            )
            .mean();


        // Convert temperature from Kelvin to Celsius.

        var meanTemperature = monthlyERA5
            .select('temperature_2m')
            .subtract(273.15)
            .rename('Mean_Temperature');


        var minimumTemperature = monthlyERA5
            .select('temperature_2m_min')
            .subtract(273.15)
            .rename('Minimum_Temperature');


        var maximumTemperature = monthlyERA5
            .select('temperature_2m_max')
            .subtract(273.15)
            .rename('Maximum_Temperature');


        // Soil moisture variables.

        var surfaceMoisture = monthlyERA5
            .select('volumetric_soil_water_layer_1')
            .rename('Surface_Moisture');


        var deeperMoisture = monthlyERA5
            .select('volumetric_soil_water_layer_2')
            .rename('Deeper_Moisture');


        // -----------------------------------------------------------
        // STEP 6D: COMBINE ALL MONTHLY VARIABLES
        // -----------------------------------------------------------

        var integratedImage = monthlyNDVI
            .addBands(monthlyRainfall)
            .addBands(meanTemperature)
            .addBands(minimumTemperature)
            .addBands(maximumTemperature)
            .addBands(surfaceMoisture)
            .addBands(deeperMoisture);


        // -----------------------------------------------------------
        // STEP 6E: DISTRICT-LEVEL STATISTICS
        // -----------------------------------------------------------

        var districtStatistics = integratedImage.reduceRegions({

            collection: districts,

            reducer: ee.Reducer.mean(),

            scale: SCALE,

            tileScale: 8

        });


        // Attach year and month information.

        var monthlyFeatures = districtStatistics.map(
            function (feature) {

                return feature.set({

                    YEAR: analysisYear,

                    MONTH: month,

                    MONTH_START: monthStart.format(
                        'YYYY-MM-dd'
                    )

                });

            }
        );


        return monthlyFeatures;

    });


    // Combine monthly results for this year only.

    var monthlyData = ee.FeatureCollection(
        monthlyCollections
    ).flatten();


    print(
        'Expected monthly records:',
        monthCount * 2
    );

    print(
        'Monthly integrated dataset for ' + analysisYear,
        monthlyData
    );


    // =================================================================
    // STEP 7: PREVIOUS-MONTH CLIMATE VARIABLES
    // =================================================================

    var monthlyWithLag = monthlyData.map(
        function (feature) {

            var currentMonth = ee.Number(
                feature.get('MONTH')
            );

            var districtName = feature.get(
                'DISTRICT'
            );


            // Find the previous month in the same district.

            var previousMonthData = monthlyData
                .filter(
                    ee.Filter.eq(
                        'DISTRICT',
                        districtName
                    )
                )
                .filter(
                    ee.Filter.eq(
                        'MONTH',
                        currentMonth.subtract(1)
                    )
                );


            // January has no previous month within this year.

            var hasPreviousMonth = currentMonth.gt(1);


            var previousFeature = ee.Feature(
                previousMonthData.first()
            );


            var previousRainfall = ee.Algorithms.If(
                hasPreviousMonth,
                previousFeature.get('Rainfall'),
                null
            );


            var previousTemperature = ee.Algorithms.If(
                hasPreviousMonth,
                previousFeature.get('Mean_Temperature'),
                null
            );


            var previousSurfaceMoisture = ee.Algorithms.If(
                hasPreviousMonth,
                previousFeature.get('Surface_Moisture'),
                null
            );


            var previousDeeperMoisture = ee.Algorithms.If(
                hasPreviousMonth,
                previousFeature.get('Deeper_Moisture'),
                null
            );


            return feature.set({

                Previous_Rainfall: previousRainfall,

                Previous_Temperature: previousTemperature,

                Previous_Surface_Moisture:
                    previousSurfaceMoisture,

                Previous_Deeper_Moisture:
                    previousDeeperMoisture

            });

        }
    );


    print(
        'Lagged monthly records for ' + analysisYear,
        monthlyWithLag.size()
    );


    // =================================================================
    // STEP 8: CLIMATE-VEGETATION CORRELATION ANALYSIS
    // =================================================================

    var correlationFeatures = [];


    // Districts.

    var districtNames = [
        'Kondoa',
        'Bahi'
    ];


    // Eight climate-vegetation relationships.

    var relationships = [

        {
            x: 'Rainfall',
            y: 'NDVI',
            name: 'Current Rainfall vs Current NDVI'
        },

        {
            x: 'Mean_Temperature',
            y: 'NDVI',
            name: 'Current Temperature vs Current NDVI'
        },

        {
            x: 'Surface_Moisture',
            y: 'NDVI',
            name: 'Current Surface Moisture vs Current NDVI'
        },

        {
            x: 'Deeper_Moisture',
            y: 'NDVI',
            name: 'Current Deeper Moisture vs Current NDVI'
        },

        {
            x: 'Previous_Rainfall',
            y: 'NDVI',
            name: 'Previous Rainfall vs Current NDVI'
        },

        {
            x: 'Previous_Temperature',
            y: 'NDVI',
            name: 'Previous Temperature vs Current NDVI'
        },

        {
            x: 'Previous_Surface_Moisture',
            y: 'NDVI',
            name: 'Previous Surface Moisture vs Current NDVI'
        },

        {
            x: 'Previous_Deeper_Moisture',
            y: 'NDVI',
            name: 'Previous Deeper Moisture vs Current NDVI'
        }

    ];


    // Calculate correlations for each district.

    districtNames.forEach(function (districtName) {

        relationships.forEach(function (relationship) {

            var result = calculateCorrelation(

                monthlyWithLag,

                districtName,

                relationship.x,

                relationship.y,

                relationship.name,

                analysisYear

            );

            correlationFeatures.push(result);

        });

    });


    var correlationData = ee.FeatureCollection(
        correlationFeatures
    );


    print(
        'Expected correlation records:',
        16
    );

    print(
        'Correlation results for ' + analysisYear,
        correlationData
    );


    // =================================================================
    // STEP 9: EXPORT YEARLY MONTHLY INTEGRATED DATA
    // =================================================================

    Export.table.toDrive({

        collection: monthlyWithLag,

        description:
            'AGE418_Section_1_7_Monthly_Data_' + analysisYear,

        folder: EXPORT_FOLDER,

        fileNamePrefix:
            'AGE418_Section_1_7_Monthly_Data_' + analysisYear,

        fileFormat: 'CSV'

    });


    // =================================================================
    // STEP 10: EXPORT YEARLY CORRELATION RESULTS
    // =================================================================

    Export.table.toDrive({

        collection: correlationData,

        description:
            'AGE418_Section_1_7_Correlations_' + analysisYear,

        folder: EXPORT_FOLDER,

        fileNamePrefix:
            'AGE418_Section_1_7_Correlations_' + analysisYear,

        fileFormat: 'CSV'

    });


    // =================================================================
    // STEP 11: YEARLY PROCESSING SUMMARY
    // =================================================================

    print(
        'EXPORT TASKS CREATED FOR YEAR:',
        analysisYear
    );

    print(
        'Monthly data export:',
        'AGE418_Section_1_7_Monthly_Data_' + analysisYear
    );

    print(
        'Correlation export:',
        'AGE418_Section_1_7_Correlations_' + analysisYear
    );

    print(
        'Months processed:',
        monthCount
    );

    print(
        'Expected monthly records:',
        monthCount * 2
    );

    print(
        'Expected correlation records:',
        16
    );

    print('------------------------------------------------');

}


// ====================================================================
// STEP 12: SEQUENTIAL MULTI-YEAR PROCESSING LOOP
// ====================================================================

// Process each year independently.
//
// 2017 → 2018 → 2019 → 2020 → 2021
//      → 2022 → 2023 → 2024 → 2025 → 2026

for (
    var year = FIRST_YEAR;
    year <= LAST_YEAR;
    year++
) {

    processYear(year);

}


// ====================================================================
// STEP 13: FINAL PROCESSING SUMMARY
// ====================================================================

print('');

print('================================================');

print('SECTION 1.7 PROCESSING LOOP COMPLETED');

print('================================================');

print('First year:', FIRST_YEAR);

print('Last year:', LAST_YEAR);

print(
    'Total years:',
    LAST_YEAR - FIRST_YEAR + 1
);

print(
    'Processing approach:',
    'Sequential yearly processing'
);

print(
    'Spatial scale:',
    SCALE,
    'metres'
);

print(
    'Years 2017–2025:',
    '12 months per year'
);

print(
    'Year 2026:',
    'January–November only'
);

print(
    'Monthly data export tasks:',
    10
);

print(
    'Correlation export tasks:',
    10
);

print(
    'Total export tasks:',
    20
);

print(
    'Export folder:',
    EXPORT_FOLDER
);

print('================================================');

print(
    'IMPORTANT: Start export tasks from the Tasks tab.'
);

print(
    'Run exports individually to reduce Earth Engine workload.'
);

print('================================================');