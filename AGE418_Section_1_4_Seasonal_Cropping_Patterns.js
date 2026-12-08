/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.4: SEASONAL CROPPING PATTERNS AND VEGETATION DYNAMICS
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania
 *
 * ANALYSIS:
 * 2017–2026
 *
 * DATA:
 * 1. Sentinel-2 Surface Reflectance Harmonized
 * 2. CHIRPS Daily Rainfall
 *
 * OUTPUT:
 * Monthly NDVI and rainfall statistics
 * Annual NDVI and rainfall statistics
 * Seasonal NDVI and rainfall statistics
 *
 * AUTHOR: W. W. Kusekwa
 *
 * PROCESSING STRATEGY:
 * Each year is processed separately to reduce memory consumption.
 * The script creates three CSV export tasks for each year.
 *******************************************************************************/


// ================================================================
// STEP 1: LOAD THE STUDY AREA
// ================================================================

var wards = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var studyArea = wards.geometry();

var kondoaWards = wards.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahiWards = wards.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

// Create district-level boundaries.

var districts = ee.FeatureCollection([
  ee.Feature(kondoaWards.geometry(), {
    DISTRICT: 'Kondoa'
  }),

  ee.Feature(bahiWards.geometry(), {
    DISTRICT: 'Bahi'
  })
]);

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

print('======================================');
print('SECTION 1.4: STUDY AREA');
print('======================================');

print('Total wards:', wards.size());
print('Kondoa wards:', kondoaWards.size());
print('Bahi wards:', bahiWards.size());


// ================================================================
// STEP 2: SELECT THE ANALYSIS PERIOD
// ================================================================

// CHANGE ONLY LAST_YEAR WHEN YOU WANT TO EXTEND THE ANALYSIS.
//
// Example:
// LAST_YEAR = 2020 processes 2017–2020.
// LAST_YEAR = 2025 processes 2017–2025.
// LAST_YEAR = 2026 processes 2017–2026.

var FIRST_YEAR = 2017;
var LAST_YEAR = 2026;

// 2026 data are incomplete.
// The analysis ends on 1 December 2026.

var ANALYSIS_END = ee.Date('2026-12-01');

var EXPORT_FOLDER = 'AGE418_Section_1_4';

var REDUCTION_SCALE = 5000;

print('======================================');
print('ANALYSIS SETTINGS');
print('======================================');

print('First year:', FIRST_YEAR);
print('Last year:', LAST_YEAR);
print('Years to process:', LAST_YEAR - FIRST_YEAR + 1);
print('Export folder:', EXPORT_FOLDER);
print('Spatial scale:', REDUCTION_SCALE, 'metres');


// ================================================================
// STEP 3: LOAD SATELLITE AND RAINFALL DATA
// ================================================================

// Sentinel-2 Surface Reflectance.

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterBounds(studyArea)
  .filterDate(
    ee.Date.fromYMD(FIRST_YEAR, 1, 1),
    ANALYSIS_END
  )
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  );

// CHIRPS daily rainfall.

var chirps = ee.ImageCollection(
  'UCSB-CHG/CHIRPS/DAILY'
)
  .filterBounds(studyArea)
  .filterDate(
    ee.Date.fromYMD(FIRST_YEAR, 1, 1),
    ANALYSIS_END
  );

print('======================================');
print('DATA AVAILABILITY');
print('======================================');

print('Sentinel-2 images:', sentinel2.size());
print('CHIRPS daily images:', chirps.size());


// ================================================================
// STEP 4: CLOUD MASKING AND NDVI CALCULATION
// ================================================================

// Remove unwanted Sentinel-2 scene classification classes.

function calculateNDVI(image) {

  var scl = image.select('SCL');

  var cloudMask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  var maskedImage = image.updateMask(cloudMask);

  var ndvi = maskedImage.normalizedDifference([
    'B8',
    'B4'
  ]).rename('NDVI');

  return ndvi.copyProperties(
    image,
    ['system:time_start']
  );
}


// ================================================================
// STEP 5: FUNCTION FOR DISTRICT-LEVEL STATISTICS
// ================================================================

// Calculate mean NDVI and total rainfall for each district.

function calculateDistrictStatistics(
  startDate,
  endDate,
  year,
  periodType,
  monthNumber,
  seasonName
) {

  // Sentinel-2 images for the selected period.

  var periodS2 = sentinel2
    .filterDate(startDate, endDate);

  // Calculate the median NDVI composite.

  var ndviCollection = periodS2.map(calculateNDVI);

  var ndviImage = ndviCollection
    .median()
    .rename('NDVI');

  // CHIRPS rainfall for the selected period.

  var periodRainfall = chirps
    .filterDate(startDate, endDate);

  // Sum daily rainfall to obtain total rainfall.

  var rainfallImage = periodRainfall
    .select('precipitation')
    .sum()
    .rename('RAINFALL_MM');

  // Combine NDVI and rainfall.

  var combinedImage = ndviImage.addBands(
    rainfallImage
  );

  // Calculate district-level means.

  var statistics = combinedImage.reduceRegions({

    collection: districts,

    reducer: ee.Reducer.mean(),

    scale: REDUCTION_SCALE,

    tileScale: 8

  });

  // Format the output table.

  var formattedStatistics = statistics.map(function (feature) {

    return ee.Feature(null, {

      YEAR: year,

      PERIOD_TYPE: periodType,

      MONTH: monthNumber,

      SEASON: seasonName,

      DISTRICT: feature.get('DISTRICT'),

      NDVI_MEAN: feature.get('NDVI'),

      RAINFALL_MM: feature.get('RAINFALL_MM')

    });

  });

  return formattedStatistics;
}


// ================================================================
// STEP 6: GENERATE MONTHLY STATISTICS
// ================================================================

function createMonthlyStatistics(year) {

  var monthlyData = ee.FeatureCollection([]);

  // 2026 has incomplete data, ending in November.

  var lastMonth = (year === 2026) ? 11 : 12;

  for (var month = 1; month <= lastMonth; month++) {

    var startDate = ee.Date.fromYMD(
      year,
      month,
      1
    );

    var endDate = startDate.advance(1, 'month');

    // Prevent processing beyond the available 2026 period.

    if (year === 2026 && month === 11) {
      endDate = ANALYSIS_END;
    }

    var monthStatistics = calculateDistrictStatistics(

      startDate,

      endDate,

      year,

      'Monthly',

      month,

      'Monthly'

    );

    monthlyData = monthlyData.merge(
      monthStatistics
    );

  }

  return monthlyData;
}


// ================================================================
// STEP 7: GENERATE ANNUAL STATISTICS
// ================================================================

function createAnnualStatistics(year) {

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

  var annualData = calculateDistrictStatistics(

    startDate,

    endDate,

    year,

    'Annual',

    0,

    'Annual'

  );

  return annualData;
}


// ================================================================
// STEP 8: GENERATE SEASONAL STATISTICS
// ================================================================

// Seasonal periods used in this analysis:
//
// Wet period: January–May
// Dry period: June–September
// Transition/recovery period: October–December
//
// These are operational analysis periods. Their suitability should
// be assessed using the observed rainfall and NDVI patterns.

function createSeasonalStatistics(year) {

  var seasonalData = ee.FeatureCollection([]);

  var seasons = [

    {
      name: 'Wet',
      startMonth: 1,
      endMonth: 6
    },

    {
      name: 'Dry',
      startMonth: 6,
      endMonth: 10
    },

    {
      name: 'Transition_Recovery',
      startMonth: 10,
      endMonth: 13
    }

  ];

  seasons.forEach(function (season) {

    var startDate = ee.Date.fromYMD(
      year,
      season.startMonth,
      1
    );

    var endDate;

    if (year === 2026 && season.endMonth === 13) {

      // 2026 transition period ends on 1 December.

      endDate = ANALYSIS_END;

    } else if (season.endMonth === 13) {

      endDate = ee.Date.fromYMD(
        year + 1,
        1,
        1
      );

    } else {

      endDate = ee.Date.fromYMD(
        year,
        season.endMonth,
        1
      );

    }

    var seasonStatistics = calculateDistrictStatistics(

      startDate,

      endDate,

      year,

      'Seasonal',

      0,

      season.name

    );

    seasonalData = seasonalData.merge(
      seasonStatistics
    );

  });

  return seasonalData;
}


// ================================================================
// STEP 9: PROCESS ALL YEARS SEQUENTIALLY
// ================================================================

// IMPORTANT:
//
// The loop processes one year at a time.
// It does not combine all satellite images into one large composite.
//
// Each year produces:
// 1. Monthly statistics CSV.
// 2. Annual statistics CSV.
// 3. Seasonal statistics CSV.
//
// Total export tasks:
// Number of years × 3.

var allYears = [];

for (
  var selectedYear = FIRST_YEAR;
  selectedYear <= LAST_YEAR;
  selectedYear++
) {

  allYears.push(selectedYear);

}

print('======================================');
print('YEARS TO BE PROCESSED');
print('======================================');

print(allYears);


// ================================================================
// STEP 10: CREATE EXPORT TASKS FOR EVERY YEAR
// ================================================================

allYears.forEach(function (year) {

  print('--------------------------------------');
  print('PROCESSING YEAR:', year);
  print('--------------------------------------');

  // Generate monthly statistics.

  var monthlyData = createMonthlyStatistics(year);

  // Generate annual statistics.

  var annualData = createAnnualStatistics(year);

  // Generate seasonal statistics.

  var seasonalData = createSeasonalStatistics(year);


  // --------------------------------------------------------------
  // EXPORT 1: MONTHLY STATISTICS
  // --------------------------------------------------------------

  Export.table.toDrive({

    collection: monthlyData,

    description: 'AGE418_Monthly_Statistics_' + year,

    folder: EXPORT_FOLDER,

    fileNamePrefix: 'AGE418_Monthly_Statistics_' + year,

    fileFormat: 'CSV'

  });


  // --------------------------------------------------------------
  // EXPORT 2: ANNUAL STATISTICS
  // --------------------------------------------------------------

  Export.table.toDrive({

    collection: annualData,

    description: 'AGE418_Annual_Statistics_' + year,

    folder: EXPORT_FOLDER,

    fileNamePrefix: 'AGE418_Annual_Statistics_' + year,

    fileFormat: 'CSV'

  });


  // --------------------------------------------------------------
  // EXPORT 3: SEASONAL STATISTICS
  // --------------------------------------------------------------

  Export.table.toDrive({

    collection: seasonalData,

    description: 'AGE418_Seasonal_Statistics_' + year,

    folder: EXPORT_FOLDER,

    fileNamePrefix: 'AGE418_Seasonal_Statistics_' + year,

    fileFormat: 'CSV'

  });

});


// ================================================================
// STEP 11: MONTHLY NDVI AND RAINFALL CHARTS
// ================================================================

// These charts use the last year selected in STEP 2.
// All selected years are still included in the export tasks.

var chartYear = LAST_YEAR;

var chartMonthlyData = createMonthlyStatistics(chartYear);

print('======================================');
print('MONTHLY ANALYSIS FOR LAST SELECTED YEAR');
print('======================================');

print('Chart year:', chartYear);

print('Monthly records:', chartMonthlyData.size());


// Monthly NDVI comparison.

var monthlyNDVIChart = ui.Chart.feature.groups({

  features: chartMonthlyData.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'NDVI_MEAN',

  seriesProperty: 'DISTRICT'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly NDVI Comparison - ' + chartYear,

    hAxis: {
      title: 'Month',
      gridlines: { count: 12 }
    },

    vAxis: {
      title: 'Mean NDVI'
    },

    lineWidth: 2,

    pointSize: 4,

    interpolateNulls: true

  });

print(monthlyNDVIChart);


// Monthly rainfall comparison.

var monthlyRainfallChart = ui.Chart.feature.groups({

  features: chartMonthlyData.sort('MONTH'),

  xProperty: 'MONTH',

  yProperty: 'RAINFALL_MM',

  seriesProperty: 'DISTRICT'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Monthly Rainfall Comparison - ' + chartYear,

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Rainfall (mm)'
    },

    interpolateNulls: true

  });

print(monthlyRainfallChart);


// ================================================================
// STEP 12: SEASONAL NDVI AND RAINFALL CHARTS
// ================================================================

var chartSeasonalData = createSeasonalStatistics(chartYear);

print('======================================');
print('SEASONAL ANALYSIS');
print('======================================');

print('Seasonal records:', chartSeasonalData.size());


// Seasonal NDVI comparison.

var seasonalNDVIChart = ui.Chart.feature.groups({

  features: chartSeasonalData,

  xProperty: 'SEASON',

  yProperty: 'NDVI_MEAN',

  seriesProperty: 'DISTRICT'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Seasonal NDVI Comparison - ' + chartYear,

    hAxis: {
      title: 'Season'
    },

    vAxis: {
      title: 'Mean NDVI'
    }

  });

print(seasonalNDVIChart);


// Seasonal rainfall comparison.

var seasonalRainfallChart = ui.Chart.feature.groups({

  features: chartSeasonalData,

  xProperty: 'SEASON',

  yProperty: 'RAINFALL_MM',

  seriesProperty: 'DISTRICT'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Seasonal Rainfall Comparison - ' + chartYear,

    hAxis: {
      title: 'Season'
    },

    vAxis: {
      title: 'Rainfall (mm)'
    }

  });

print(seasonalRainfallChart);


// ================================================================
// STEP 13: PROCESSING SUMMARY
// ================================================================

print('======================================');
print('SECTION 1.4 PROCESSING SUMMARY');
print('======================================');

print('Study area: Kondoa and Bahi');

print('Total wards:', wards.size());

print('First analysis year:', FIRST_YEAR);

print('Last analysis year:', LAST_YEAR);

print('Number of years:', allYears.length);

print('Monthly statistics: Generated for each year');

print('Annual statistics: Generated for each year');

print('Seasonal statistics: Generated for each year');

print('Wet period: January–May');

print('Dry period: June–September');

print('Transition/recovery period: October–December');

print('Spatial reduction scale:', REDUCTION_SCALE, 'metres');

print('Export folder:', EXPORT_FOLDER);

print('Total export tasks:', allYears.length * 3);

print('2026 data are incomplete and end on 1 December.');

print('======================================');
print('SECTION 1.4 SCRIPT COMPLETED');
print('======================================');