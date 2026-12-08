/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.5: RAINFALL AND TEMPERATURE VARIABILITY
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania
 *
 * ANALYSIS PERIOD:
 * Annual climate variability: 2016–2026
 * Monthly climate distribution: 2025
 *
 * DATASETS:
 * 1. CHIRPS Daily Rainfall
 * 2. ERA5-Land Daily Aggregated
 *
 * PARAMETERS:
 * Rainfall: mm
 * Temperature: Celsius
 * Spatial scale: 11,000 metres
 *
 * AUTHOR: W. W. Kusekwa
 *******************************************************************************/


// ================================================================
// STEP 1: LOAD STUDY AREA
// ================================================================

var wards = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var studyArea = wards.geometry();

var kondoa = wards.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = wards.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

// Create district boundaries.

var districts = ee.FeatureCollection([

  ee.Feature(kondoa.geometry(), {
    DISTRICT: 'Kondoa'
  }),

  ee.Feature(bahi.geometry(), {
    DISTRICT: 'Bahi'
  })

]);

Map.centerObject(studyArea, 8);

Map.addLayer(
  kondoa,
  { color: 'red' },
  'Kondoa'
);

Map.addLayer(
  bahi,
  { color: 'blue' },
  'Bahi'
);

print('======================================');
print('SECTION 1.5: STUDY AREA');
print('======================================');

print('Total wards:', wards.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());


// ================================================================
// STEP 2: ANALYSIS SETTINGS
// ================================================================

var FIRST_YEAR = 2016;

var LAST_YEAR = 2026;

var MONTHLY_YEAR = 2025;

var ANALYSIS_END = ee.Date('2026-12-01');

var SCALE = 11000;

var EXPORT_FOLDER = 'AGE418_1.5_Climate_Variability';

print('======================================');
print('ANALYSIS SETTINGS');
print('======================================');

print('First year:', FIRST_YEAR);
print('Last year:', LAST_YEAR);
print('Monthly analysis year:', MONTHLY_YEAR);
print('Spatial scale:', SCALE, 'metres');


// ================================================================
// STEP 3: LOAD CHIRPS RAINFALL DATA
// ================================================================

var chirps = ee.ImageCollection(
  'UCSB-CHG/CHIRPS/DAILY'
)
  .filterBounds(studyArea)
  .filterDate(
    ee.Date.fromYMD(FIRST_YEAR, 1, 1),
    ANALYSIS_END
  )
  .select('precipitation');

print('======================================');
print('CHIRPS RAINFALL DATA');
print('======================================');

print('CHIRPS daily images:', chirps.size());


// ================================================================
// STEP 4: LOAD ERA5-LAND TEMPERATURE DATA
// ================================================================

var era5 = ee.ImageCollection(
  'ECMWF/ERA5_LAND/DAILY_AGGR'
)
  .filterBounds(studyArea)
  .filterDate(
    ee.Date.fromYMD(FIRST_YEAR, 1, 1),
    ANALYSIS_END
  )
  .select([

    'temperature_2m',

    'temperature_2m_min',

    'temperature_2m_max'

  ]);

print('======================================');
print('ERA5-LAND TEMPERATURE DATA');
print('======================================');

print('ERA5-Land daily images:', era5.size());

print('Temperature bands:', era5.first().bandNames());


// ================================================================
// STEP 5: FUNCTION FOR CLIMATE STATISTICS
// ================================================================

// This function calculates:
// 1. Total rainfall.
// 2. Mean air temperature.
// 3. Mean daily minimum temperature.
// 4. Mean daily maximum temperature.
//
// District-level statistics are calculated using the mean reducer.

function calculateClimateStatistics(
  startDate,
  endDate,
  year,
  periodType,
  month
) {

  // Filter CHIRPS rainfall.

  var rainfallCollection = chirps.filterDate(
    startDate,
    endDate
  );

  // Calculate total rainfall.

  var rainfall = rainfallCollection
    .sum()
    .rename('RAINFALL_MM');


  // Filter ERA5-Land temperature.

  var temperatureCollection = era5.filterDate(
    startDate,
    endDate
  );


  // Calculate mean temperature and convert Kelvin to Celsius.

  var meanTemperature = temperatureCollection
    .select('temperature_2m')
    .mean()
    .subtract(273.15)
    .rename('MEAN_TEMP_C');


  // Calculate mean daily minimum temperature.

  var minimumTemperature = temperatureCollection
    .select('temperature_2m_min')
    .mean()
    .subtract(273.15)
    .rename('MEAN_DAILY_MIN_TEMP_C');


  // Calculate mean daily maximum temperature.

  var maximumTemperature = temperatureCollection
    .select('temperature_2m_max')
    .mean()
    .subtract(273.15)
    .rename('MEAN_DAILY_MAX_TEMP_C');


  // Combine climate indicators.

  var climateImage = rainfall
    .addBands(meanTemperature)
    .addBands(minimumTemperature)
    .addBands(maximumTemperature);


  // Calculate district-level statistics.

  var statistics = climateImage.reduceRegions({

    collection: districts,

    reducer: ee.Reducer.mean(),

    scale: SCALE,

    tileScale: 4

  });


  // Format results.

  var formatted = statistics.map(function (feature) {

    return ee.Feature(null, {

      YEAR: year,

      PERIOD_TYPE: periodType,

      MONTH: month,

      DISTRICT: feature.get('DISTRICT'),

      RAINFALL_MM: feature.get('RAINFALL_MM'),

      MEAN_TEMP_C: feature.get('MEAN_TEMP_C'),

      MEAN_DAILY_MIN_TEMP_C:
        feature.get('MEAN_DAILY_MIN_TEMP_C'),

      MEAN_DAILY_MAX_TEMP_C:
        feature.get('MEAN_DAILY_MAX_TEMP_C')

    });

  });

  return formatted;
}


// ================================================================
// STEP 6: ANNUAL CLIMATE VARIABILITY 2016–2026
// ================================================================

// Process each year separately and combine the small
// district-level results into one annual FeatureCollection.

var annualClimate = ee.FeatureCollection([]);

for (
  var year = FIRST_YEAR;
  year <= LAST_YEAR;
  year++
) {

  var startDate = ee.Date.fromYMD(
    year,
    1,
    1
  );

  var endDate;

  if (year === 2026) {

    endDate = ANALYSIS_END;

  } else {

    endDate = ee.Date.fromYMD(
      year + 1,
      1,
      1
    );

  }

  var annualStatistics = calculateClimateStatistics(

    startDate,

    endDate,

    year,

    'Annual',

    0

  );

  annualClimate = annualClimate.merge(
    annualStatistics
  );

}

print('======================================');
print('ANNUAL CLIMATE VARIABILITY');
print('======================================');

print('Annual records:', annualClimate.size());

print('Annual climate table:', annualClimate);

print('First annual record:', annualClimate.first());


// ================================================================
// STEP 7: MONTHLY CLIMATE VARIABILITY FOR 2025
// ================================================================

var monthlyClimate = ee.FeatureCollection([]);

for (var month = 1; month <= 12; month++) {

  var monthStart = ee.Date.fromYMD(
    MONTHLY_YEAR,
    month,
    1
  );

  var monthEnd = monthStart.advance(
    1,
    'month'
  );

  var monthlyStatistics = calculateClimateStatistics(

    monthStart,

    monthEnd,

    MONTHLY_YEAR,

    'Monthly',

    month

  );

  monthlyClimate = monthlyClimate.merge(
    monthlyStatistics
  );

}

print('======================================');
print('MONTHLY CLIMATE VARIABILITY');
print('======================================');

print('Monthly records:', monthlyClimate.size());

print('Monthly climate table:', monthlyClimate);


// ================================================================
// STEP 8: MONTHLY RAINFALL COMPARISON
// ================================================================

var rainfallChart = ui.Chart.feature.groups({

  features: monthlyClimate.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'RAINFALL_MM',

  seriesProperty: 'DISTRICT'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Monthly Rainfall Comparison - 2025',

    hAxis: {
      title: 'Month',
      gridlines: { count: 12 }
    },

    vAxis: {
      title: 'Rainfall (mm)'
    },

    legend: {
      position: 'bottom'
    },

    bar: {
      groupWidth: '70%'
    }

  });

print(rainfallChart);


// ================================================================
// STEP 9: MONTHLY MEAN TEMPERATURE COMPARISON
// ================================================================

var meanTemperatureChart = ui.Chart.feature.groups({

  features: monthlyClimate.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'MEAN_TEMP_C',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Mean Temperature - 2025',

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Mean Temperature (°C)'
    },

    lineWidth: 2,

    pointSize: 4

  });

print(meanTemperatureChart);


// ================================================================
// STEP 10: MONTHLY MINIMUM TEMPERATURE COMPARISON
// ================================================================

var minimumTemperatureChart = ui.Chart.feature.groups({

  features: monthlyClimate.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'MEAN_DAILY_MIN_TEMP_C',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Mean Daily Minimum Temperature - 2025',

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Temperature (°C)'
    },

    lineWidth: 2,

    pointSize: 4

  });

print(minimumTemperatureChart);


// ================================================================
// STEP 11: MONTHLY MAXIMUM TEMPERATURE COMPARISON
// ================================================================

var maximumTemperatureChart = ui.Chart.feature.groups({

  features: monthlyClimate.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'MEAN_DAILY_MAX_TEMP_C',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Mean Daily Maximum Temperature - 2025',

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Temperature (°C)'
    },

    lineWidth: 2,

    pointSize: 4

  });

print(maximumTemperatureChart);


// ================================================================
// STEP 12: ANNUAL RAINFALL VARIABILITY
// ================================================================

var annualRainfallChart = ui.Chart.feature.groups({

  features: annualClimate.sort('YEAR'),

  xProperty: 'YEAR',

  yProperty: 'RAINFALL_MM',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Annual Rainfall Variability (2016–2026)',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Annual Rainfall (mm)'
    },

    lineWidth: 2,

    pointSize: 5

  });

print(annualRainfallChart);


// ================================================================
// STEP 13: ANNUAL MEAN TEMPERATURE VARIABILITY
// ================================================================

var annualTemperatureChart = ui.Chart.feature.groups({

  features: annualClimate.sort('YEAR'),

  xProperty: 'YEAR',

  yProperty: 'MEAN_TEMP_C',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Annual Mean Temperature Variability (2016–2026)',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Mean Temperature (°C)'
    },

    lineWidth: 2,

    pointSize: 5

  });

print(annualTemperatureChart);


// ================================================================
// STEP 14: EXPORT ANNUAL CLIMATE DATA
// ================================================================

Export.table.toDrive({

  collection: annualClimate,

  description: 'AGE418_Annual_Climate_Variability_2016_2026',

  folder: EXPORT_FOLDER,

  fileNamePrefix: 'AGE418_Annual_Climate_Variability_2016_2026',

  fileFormat: 'CSV'

});


// ================================================================
// STEP 15: EXPORT MONTHLY CLIMATE DATA
// ================================================================

Export.table.toDrive({

  collection: monthlyClimate,

  description: 'AGE418_Monthly_Climate_Variability_2025',

  folder: EXPORT_FOLDER,

  fileNamePrefix: 'AGE418_Monthly_Climate_Variability_2025',

  fileFormat: 'CSV'

});


// ================================================================
// STEP 16: PROCESSING SUMMARY
// ================================================================

print('======================================');
print('SECTION 1.5 PROCESSING SUMMARY');
print('======================================');

print('Study area: Kondoa and Bahi');

print('Annual analysis: 2016–2026');

print('Monthly analysis:', MONTHLY_YEAR);

print('CHIRPS: Daily rainfall');

print('ERA5-Land: Daily temperature');

print('Temperature unit: Celsius');

print('Rainfall unit: Millimetres');

print('Annual records:', annualClimate.size());

print('Monthly records:', monthlyClimate.size());

print('Number of charts: 6');

print('Number of export tasks: 2');

print('Export folder:', EXPORT_FOLDER);

print('2026 data are incomplete.');

print('======================================');
print('SECTION 1.5 SCRIPT COMPLETED');
print('======================================');
