
/*******************************************************************************
 * AGE 418 - SECTION 1.6
 * VEGETATION RECOVERY, CROP WILTING AND MOISTURE STRESS
 *
 * Study Area: Kondoa and Bahi Districts, Dodoma, Tanzania
 * Analysis Period: 2017-2026
 *
 * Processing method: One year at a time
 *
 * Data sources:
 * 1. Sentinel-2 Surface Reflectance
 * 2. CHIRPS Daily Rainfall
 * 3. ERA5-Land Daily Aggregated Soil Moisture
 *
 * Author: W. W. Kusekwa
 *******************************************************************************/


// ============================================================================
// STEP 1: ANALYSIS SETTINGS
// ============================================================================

// Change this value for each processing run.
// Run 2017, then 2018, and continue up to 2026.

var ANALYSIS_YEAR = 2016;

// Spatial resolution.

var SCALE = 11000;

// Export folder.

var EXPORT_FOLDER =
  'AGE418_1.6_Vegetation_Recovery_Moisture_Stress';

// Define the processing dates.

var START_DATE = ee.Date.fromYMD(
  ANALYSIS_YEAR, 1, 1
);

var END_DATE = ee.Date.fromYMD(
  ANALYSIS_YEAR + 1, 1, 1
);

// 2026 is incomplete: process January-November only.

if (ANALYSIS_YEAR === 2026) {
  END_DATE = ee.Date('2026-12-01');
}

var MONTH_COUNT = ANALYSIS_YEAR === 2026 ? 11 : 12;


// ============================================================================
// STEP 2: STUDY AREA
// ============================================================================

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

var kondoaGeometry = kondoa.geometry();

var bahiGeometry = bahi.geometry();

var studyGeometry = studyArea.geometry();

Map.centerObject(studyArea, 8);

Map.addLayer(kondoa, { color: 'red' }, 'Kondoa');

Map.addLayer(bahi, { color: 'blue' }, 'Bahi');

print('======================================');
print('SECTION 1.6: STUDY AREA');
print('======================================');

print('Total wards:', studyArea.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());
print('Processing year:', ANALYSIS_YEAR);
print('Number of months:', MONTH_COUNT);


// ============================================================================
// STEP 3: SENTINEL-2 DATA
// ============================================================================

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterBounds(studyGeometry)
  .filterDate(START_DATE, END_DATE)
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  );

print('Sentinel-2 image count:', sentinel2.size());


// ============================================================================
// STEP 4: CLOUD MASKING AND NDVI
// ============================================================================

function calculateNDVI(image) {

  var scl = image.select('SCL');

  var mask = scl.neq(3)
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  var masked = image.updateMask(mask);

  var ndvi = masked.normalizedDifference([
    'B8',
    'B4'
  ]).rename('NDVI');

  return ndvi.copyProperties(
    image,
    ['system:time_start']
  );
}

var ndviCollection = sentinel2.map(calculateNDVI);


// ============================================================================
// STEP 5: CHIRPS RAINFALL
// ============================================================================

var chirps = ee.ImageCollection(
  'UCSB-CHG/CHIRPS/DAILY'
)
  .filterBounds(studyGeometry)
  .filterDate(START_DATE, END_DATE)
  .select('precipitation');

print('CHIRPS daily image count:', chirps.size());


// ============================================================================
// STEP 6: ERA5-LAND SOIL MOISTURE
// ============================================================================

var era5 = ee.ImageCollection(
  'ECMWF/ERA5_LAND/DAILY_AGGR'
)
  .filterBounds(studyGeometry)
  .filterDate(START_DATE, END_DATE)
  .select([
    'volumetric_soil_water_layer_1',
    'volumetric_soil_water_layer_2'
  ]);

print('ERA5-Land daily image count:', era5.size());


// ============================================================================
// STEP 7: EMPTY NDVI IMAGE
// ============================================================================

// This prevents errors in months without Sentinel-2 observations.

var emptyNDVI = ee.Image.constant(0)
  .rename('NDVI')
  .updateMask(ee.Image.constant(0));


// ============================================================================
// STEP 8: MONTHLY ANALYSIS
// ============================================================================

// Process only the selected year's months.

var monthList = ee.List.sequence(
  0,
  MONTH_COUNT - 1
);

var monthlyData = ee.FeatureCollection(

  monthList.map(function (monthOffset) {

    monthOffset = ee.Number(monthOffset);

    var monthStart = START_DATE.advance(
      monthOffset, 'month'
    );

    var monthEnd = monthStart.advance(
      1, 'month'
    );

    var monthNumber = monthStart.get('month');

    var monthName = monthStart.format('MMMM');

    var yearMonth = monthStart.format('YYYY-MM');


    // ------------------------------------------------------------------------
    // 8.1 MONTHLY NDVI
    // ------------------------------------------------------------------------

    var monthlyS2 = ndviCollection.filterDate(
      monthStart,
      monthEnd
    );

    var imageCount = monthlyS2.size();

    var monthlyNDVI = monthlyS2
      .merge(ee.ImageCollection([emptyNDVI]))
      .median()
      .rename('NDVI');


    // ------------------------------------------------------------------------
    // 8.2 MONTHLY RAINFALL
    // ------------------------------------------------------------------------

    var monthlyRainfall = chirps
      .filterDate(monthStart, monthEnd)
      .sum()
      .rename('Rainfall');


    // ------------------------------------------------------------------------
    // 8.3 MONTHLY SOIL MOISTURE
    // ------------------------------------------------------------------------

    var monthlySoil = era5
      .filterDate(monthStart, monthEnd)
      .mean()
      .rename([
        'Surface_Moisture',
        'Deeper_Moisture'
      ]);


    // ------------------------------------------------------------------------
    // 8.4 COMBINE MONTHLY VARIABLES
    // ------------------------------------------------------------------------

    var combined = monthlyNDVI
      .addBands(monthlyRainfall)
      .addBands(monthlySoil);


    // ------------------------------------------------------------------------
    // 8.5 KONDOA STATISTICS
    // ------------------------------------------------------------------------

    var kondoaStats = combined.reduceRegion({

      reducer: ee.Reducer.mean(),

      geometry: kondoaGeometry,

      scale: SCALE,

      maxPixels: 1e13,

      tileScale: 8

    });


    // ------------------------------------------------------------------------
    // 8.6 BAHI STATISTICS
    // ------------------------------------------------------------------------

    var bahiStats = combined.reduceRegion({

      reducer: ee.Reducer.mean(),

      geometry: bahiGeometry,

      scale: SCALE,

      maxPixels: 1e13,

      tileScale: 8

    });


    // ------------------------------------------------------------------------
    // 8.7 CREATE KONDOA RECORD
    // ------------------------------------------------------------------------

    var kondoaRecord = ee.Feature(null, {

      'Year': ANALYSIS_YEAR,

      'Month_Number': monthNumber,

      'Month': monthName,

      'YearMonth': yearMonth,

      'District': 'Kondoa',

      'Sentinel2_Image_Count': imageCount,

      'NDVI': kondoaStats.get('NDVI', null),

      'Rainfall': kondoaStats.get('Rainfall', null),

      'Surface_Moisture':
        kondoaStats.get('Surface_Moisture', null),

      'Deeper_Moisture':
        kondoaStats.get('Deeper_Moisture', null)

    });


    // ------------------------------------------------------------------------
    // 8.8 CREATE BAHI RECORD
    // ------------------------------------------------------------------------

    var bahiRecord = ee.Feature(null, {

      'Year': ANALYSIS_YEAR,

      'Month_Number': monthNumber,

      'Month': monthName,

      'YearMonth': yearMonth,

      'District': 'Bahi',

      'Sentinel2_Image_Count': imageCount,

      'NDVI': bahiStats.get('NDVI', null),

      'Rainfall': bahiStats.get('Rainfall', null),

      'Surface_Moisture':
        bahiStats.get('Surface_Moisture', null),

      'Deeper_Moisture':
        bahiStats.get('Deeper_Moisture', null)

    });


    return ee.FeatureCollection([
      kondoaRecord,
      bahiRecord
    ]);

  })

).flatten();


// ============================================================================
// STEP 9: CALCULATE MONTHLY NDVI CHANGE
// ============================================================================

// Calculate NDVI change separately for each district.

var districts = ['Kondoa', 'Bahi'];

var monthlyWithChange = ee.FeatureCollection(

  districts.map(function (districtName) {

    var districtData = monthlyData
      .filter(ee.Filter.eq('District', districtName))
      .sort('Month_Number');

    var districtList = districtData.toList(
      districtData.size()
    );

    return ee.FeatureCollection(

      monthList.map(function (offset) {

        offset = ee.Number(offset);

        var current = ee.Feature(
          districtList.get(offset)
        );

        var previous = ee.Algorithms.If(

          offset.gt(0),

          ee.Feature(
            districtList.get(offset.subtract(1))
          ),

          null

        );

        var currentNDVI = current.get('NDVI');

        var previousNDVI = ee.Algorithms.If(

          offset.gt(0),

          ee.Feature(previous).get('NDVI'),

          null

        );

        var change = ee.Algorithms.If(

          ee.Algorithms.IsEqual(previousNDVI, null),

          null,

          ee.Algorithms.If(

            ee.Algorithms.IsEqual(currentNDVI, null),

            null,

            ee.Number(currentNDVI).subtract(
              ee.Number(previousNDVI)
            )

          )

        );

        return current.set({
          'NDVI_Change': change
        });

      })

    );

  })

).flatten();

monthlyWithChange = monthlyWithChange.sort('Month_Number');

print('======================================');
print('MONTHLY ANALYSIS RESULTS');
print('======================================');

print('Expected records:', MONTH_COUNT * 2);

print('Actual records:', monthlyWithChange.size());

print('Monthly data:', monthlyWithChange);


// ============================================================================
// STEP 10: GRAPH 1 - MONTHLY NDVI
// ============================================================================

var ndviChart = ui.Chart.feature.groups({

  features: monthlyWithChange.filter(
    ee.Filter.notNull(['NDVI'])
  ),

  xProperty: 'Month_Number',

  yProperty: 'NDVI',

  seriesProperty: 'District'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly NDVI Comparison - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month',
      ticks: [
        { v: 1, f: 'Jan' },
        { v: 2, f: 'Feb' },
        { v: 3, f: 'Mar' },
        { v: 4, f: 'Apr' },
        { v: 5, f: 'May' },
        { v: 6, f: 'Jun' },
        { v: 7, f: 'Jul' },
        { v: 8, f: 'Aug' },
        { v: 9, f: 'Sep' },
        { v: 10, f: 'Oct' },
        { v: 11, f: 'Nov' },
        { v: 12, f: 'Dec' }
      ]
    },

    vAxis: {
      title: 'Mean NDVI'
    },

    lineWidth: 2,

    pointSize: 5,

    legend: {
      position: 'bottom'
    }

  });

print(ndviChart);


// ============================================================================
// STEP 11: GRAPH 2 - MONTHLY RAINFALL
// ============================================================================

var rainfallChart = ui.Chart.feature.groups({

  features: monthlyWithChange.filter(
    ee.Filter.notNull(['Rainfall'])
  ),

  xProperty: 'Month_Number',

  yProperty: 'Rainfall',

  seriesProperty: 'District'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Monthly Rainfall Comparison - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Rainfall (mm)'
    },

    legend: {
      position: 'bottom'
    }

  });

print(rainfallChart);


// ============================================================================
// STEP 12: GRAPH 3 - SURFACE SOIL MOISTURE
// ============================================================================

var surfaceChart = ui.Chart.feature.groups({

  features: monthlyWithChange.filter(
    ee.Filter.notNull(['Surface_Moisture'])
  ),

  xProperty: 'Month_Number',

  yProperty: 'Surface_Moisture',

  seriesProperty: 'District'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Surface Soil Moisture - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Volumetric Soil Water Content (m³/m³)'
    },

    lineWidth: 2,

    pointSize: 5,

    legend: {
      position: 'bottom'
    }

  });

print(surfaceChart);


// ============================================================================
// STEP 13: GRAPH 4 - DEEPER SOIL MOISTURE
// ============================================================================

var deeperChart = ui.Chart.feature.groups({

  features: monthlyWithChange.filter(
    ee.Filter.notNull(['Deeper_Moisture'])
  ),

  xProperty: 'Month_Number',

  yProperty: 'Deeper_Moisture',

  seriesProperty: 'District'

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Deeper Soil Moisture - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'Volumetric Soil Water Content (m³/m³)'
    },

    lineWidth: 2,

    pointSize: 5,

    legend: {
      position: 'bottom'
    }

  });

print(deeperChart);


// ============================================================================
// STEP 14: GRAPH 5 - MONTHLY NDVI CHANGE
// ============================================================================

var changeChart = ui.Chart.feature.groups({

  features: monthlyWithChange.filter(
    ee.Filter.notNull(['NDVI_Change'])
  ),

  xProperty: 'Month_Number',

  yProperty: 'NDVI_Change',

  seriesProperty: 'District'

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Monthly NDVI Change - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month'
    },

    vAxis: {
      title: 'NDVI Change',
      baseline: 0
    },

    legend: {
      position: 'bottom'
    }

  });

print(changeChart);


// ============================================================================
// STEP 15: EXPORT MONTHLY DATA
// ============================================================================

Export.table.toDrive({

  collection: monthlyWithChange,

  description:
    'AGE418_1_6_Monthly_Data_' + ANALYSIS_YEAR,

  folder: EXPORT_FOLDER,

  fileNamePrefix:
    'AGE418_1_6_Monthly_Data_' + ANALYSIS_YEAR,

  fileFormat: 'CSV'

});


// ============================================================================
// STEP 16: FINAL SUMMARY
// ============================================================================

print('======================================');

print('SECTION 1.6 YEARLY PROCESSING FINISHED');

print('======================================');

print('Year:', ANALYSIS_YEAR);

print('Monthly periods:', MONTH_COUNT);

print('District records:', MONTH_COUNT * 2);

print('Graphs generated:', 5);

print('Export tasks:', 1);

print('Export folder:', EXPORT_FOLDER);

print('Start the CSV export from the Tasks tab.');

print('======================================');
