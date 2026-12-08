// ==========================================================
// AGE 418 - Practical Assignment 1
// SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
// STEP 1: LOAD AND PREPARE STUDY AREA
// ==========================================================

// 1. Load the exported study-area asset
var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

// 2. Separate Kondoa and Bahi
var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

// 3. Create geometries
var kondoaGeometry = kondoa.geometry();
var bahiGeometry = bahi.geometry();
var studyGeometry = studyArea.geometry();

// 4. Print information in Console
print('Total study-area wards:', studyArea.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());

print('Kondoa area (km²):',
  kondoaGeometry.area(1).divide(1e6));

print('Bahi area (km²):',
  bahiGeometry.area(1).divide(1e6));

print('Combined study-area area (km²):',
  studyGeometry.area(1).divide(1e6));

// 5. Display boundaries
Map.setOptions('HYBRID');

Map.centerObject(studyArea, 8);

Map.addLayer(
  kondoa.style({
    color: '00FF00',
    fillColor: '00FF0022',
    width: 2
  }),
  {},
  'Kondoa'
);

Map.addLayer(
  bahi.style({
    color: 'FF8800',
    fillColor: 'FF880022',
    width: 2
  }),
  {},
  'Bahi'
);

Map.addLayer(
  studyGeometry,
  { color: 'FFFFFF' },
  'Combined study boundary',
  false
);

print('STEP 1 completed successfully.');


// ==========================================================
// AGE 418 - PRACTICAL ASSIGNMENT 1
// SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
// STEP 2: SENTINEL-1 SAR DATA ACQUISITION (2016–2026)
// ==========================================================


// ----------------------------------------------------------
// 1. LOAD THE STUDY AREA
// ----------------------------------------------------------

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

var studyGeometry = studyArea.geometry();

var kondoaGeometry = kondoa.geometry();

var bahiGeometry = bahi.geometry();

Map.centerObject(studyArea, 8);

Map.addLayer(
  studyArea,
  { color: 'yellow' },
  'Kondoa and Bahi Study Area',
  false
);


// ----------------------------------------------------------
// 2. DEFINE THE STUDY PERIOD
// ----------------------------------------------------------

var startDate = '2016-01-01';

var endDate = '2027-01-01';


// ----------------------------------------------------------
// 3. LOAD SENTINEL-1 SAR DATA
// ----------------------------------------------------------

var sentinel1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterDate(startDate, endDate)
  .filterBounds(studyGeometry)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(ee.Filter.eq('resolution_meters', 10))
  .filter(ee.Filter.listContains(
    'transmitterReceiverPolarisation', 'VV'
  ))
  .filter(ee.Filter.listContains(
    'transmitterReceiverPolarisation', 'VH'
  ))
  .select(['VV', 'VH']);


// ----------------------------------------------------------
// 4. PRINT SENTINEL-1 COLLECTION INFORMATION
// ----------------------------------------------------------

print('========== STEP 2: SENTINEL-1 DATA ==========');

print('Total study-area wards:', studyArea.size());

print('Kondoa wards:', kondoa.size());

print('Bahi wards:', bahi.size());

print('Total Sentinel-1 images:', sentinel1.size());

print('Available Sentinel-1 bands:',
  ee.Image(sentinel1.first()).bandNames()
);


// ----------------------------------------------------------
// 5. CALCULATE ANNUAL IMAGE AVAILABILITY
// ----------------------------------------------------------

var years = ee.List.sequence(2016, 2026);

var yearlyAvailability = ee.FeatureCollection(
  years.map(function (year) {

    year = ee.Number(year);

    var yearStart = ee.Date.fromYMD(year, 1, 1);

    var yearEnd = yearStart.advance(1, 'year');

    var annualImages = sentinel1.filterDate(
      yearStart,
      yearEnd
    );

    return ee.Feature(null, {
      YEAR: year,
      IMAGE_COUNT: annualImages.size()
    });

  })
);

print(
  'Annual Sentinel-1 image availability:',
  yearlyAvailability
);


// ----------------------------------------------------------
// 6. DISPLAY ANNUAL IMAGE AVAILABILITY CHART
// ----------------------------------------------------------

var availabilityChart = ui.Chart.feature.byFeature(
  yearlyAvailability,
  'YEAR',
  ['IMAGE_COUNT']
)
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Annual Sentinel-1 Image Availability (2016–2026)',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Number of Sentinel-1 images',
      minValue: 0
    },

    legend: {
      position: 'none'
    },

    colors: ['#1b9e77']

  });

print('Annual Sentinel-1 availability chart:', availabilityChart);


// ----------------------------------------------------------
// 7. DISPLAY ONE SENTINEL-1 SAMPLE IMAGE
// ----------------------------------------------------------

// Use one image instead of creating a large
// 2016–2026 median composite.

var sampleImage = ee.Image(sentinel1.first());

Map.addLayer(
  sampleImage.select('VV'),
  {
    min: -25,
    max: 0
  },
  'Sentinel-1 Sample VV',
  false
);

Map.addLayer(
  sampleImage.select('VH'),
  {
    min: -30,
    max: -5
  },
  'Sentinel-1 Sample VH',
  false
);


// ----------------------------------------------------------
// 8. COMPLETION MESSAGE
// ----------------------------------------------------------

print('STEP 2 COMPLETED: Sentinel-1 data acquisition.');

print('Study period: 2016–2026');

print('Note: 2026 data availability is incomplete.');

// ==========================================================
// AGE 418 - PRACTICAL ASSIGNMENT 1
// SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
// STEP 3: SENTINEL-2 OPTICAL DATA ACQUISITION (2017–2026)
// MEMORY-OPTIMISED VERSION
// ==========================================================


// ----------------------------------------------------------
// 1. LOAD THE STUDY AREA
// ----------------------------------------------------------

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

var studyGeometry = studyArea.geometry();

Map.centerObject(studyArea, 8);

Map.addLayer(
  studyArea,
  { color: 'yellow' },
  'Kondoa and Bahi Study Area',
  false
);


// ----------------------------------------------------------
// 2. DEFINE THE SENTINEL-2 STUDY PERIOD
// ----------------------------------------------------------

var s2StartDate = '2017-01-01';

var s2EndDate = '2027-01-01';


// ----------------------------------------------------------
// 3. LOAD SENTINEL-2 SURFACE REFLECTANCE DATA
// ----------------------------------------------------------

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterDate(s2StartDate, s2EndDate)
  .filterBounds(studyGeometry)
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  )
  .select([
    'B2',
    'B3',
    'B4',
    'B8',
    'B11',
    'B12',
    'SCL'
  ]);


// ----------------------------------------------------------
// 4. DISPLAY COLLECTION INFORMATION
// ----------------------------------------------------------

print('========== STEP 3: SENTINEL-2 DATA ==========');

print('Total study-area wards:', studyArea.size());

print('Kondoa wards:', kondoa.size());

print('Bahi wards:', bahi.size());

print(
  'Total Sentinel-2 images:',
  sentinel2.size()
);

print(
  'Available Sentinel-2 bands:',
  ee.Image(sentinel2.first()).bandNames()
);


// ----------------------------------------------------------
// 5. SELECT ONE IMAGE FOR VISUALISATION
// ----------------------------------------------------------

// Select the first available image.
// Do not calculate a multi-year median composite here.

var s2FirstImage = ee.Image(
  sentinel2.first()
);


// ----------------------------------------------------------
// 6. DISPLAY NATURAL COLOUR IMAGE
// ----------------------------------------------------------

// Natural colour uses:
// B4 = Red
// B3 = Green
// B2 = Blue

Map.addLayer(
  s2FirstImage,
  {
    bands: ['B4', 'B3', 'B2'],
    min: 0,
    max: 3000,
    gamma: 1.2
  },
  'Sentinel-2 Natural Colour',
  false
);


// ----------------------------------------------------------
// 7. DISPLAY FALSE COLOUR IMAGE
// ----------------------------------------------------------

// False colour uses:
// B8 = Near Infrared
// B4 = Red
// B3 = Green

Map.addLayer(
  s2FirstImage,
  {
    bands: ['B8', 'B4', 'B3'],
    min: 0,
    max: 4000,
    gamma: 1.2
  },
  'Sentinel-2 False Colour',
  false
);


// ----------------------------------------------------------
// 8. COMPLETION MESSAGE
// ----------------------------------------------------------

print('STEP 3 COMPLETED: Sentinel-2 data acquisition.');

print('Study period: 2017–2026');

print('Sentinel-2 data loaded successfully.');

print('2026 data availability is incomplete.');

print('Large composites will be processed separately.');


/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 * SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
 *
 * STEP 4: SENTINEL-1 AND SENTINEL-2 PREPROCESSING
 *
 * Study period:
 * Sentinel-1: 2016–2026
 * Sentinel-2: 2017–2026
 *
 * Purpose:
 * 1. Load the study area.
 * 2. Load Sentinel-1 and Sentinel-2 collections.
 * 3. Prepare Sentinel-1 VV and VH bands.
 * 4. Remove clouds and cloud shadows from Sentinel-2.
 * 5. Display sample satellite images.
 *******************************************************************************/


// ==========================================================
// 1. LOAD AND PREPARE STUDY AREA
// ==========================================================

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

var studyGeometry = studyArea.geometry();

print('STEP 4: STUDY AREA');
print('Total wards:', studyArea.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());


// ==========================================================
// 2. LOAD SENTINEL-1 DATA
// ==========================================================

var sentinel1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(studyGeometry)
  .filterDate('2016-01-01', '2027-01-01')
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(
    ee.Filter.listContains(
      'transmitterReceiverPolarisation',
      'VV'
    )
  )
  .filter(
    ee.Filter.listContains(
      'transmitterReceiverPolarisation',
      'VH'
    )
  )
  .select(['VV', 'VH']);

print('Sentinel-1 images:', sentinel1.size());


// ==========================================================
// 3. SENTINEL-1 PREPROCESSING
// ==========================================================

// Retain VV and VH polarization bands.
// Sentinel-1 GRD backscatter values are in decibels (dB).

var sentinel1Clean = sentinel1.select(['VV', 'VH']);

print(
  'Sentinel-1 images prepared:',
  sentinel1Clean.size()
);


// ==========================================================
// 4. LOAD SENTINEL-2 DATA
// ==========================================================

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterBounds(studyGeometry)
  .filterDate('2017-01-01', '2027-01-01')
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  );

print('Sentinel-2 images:', sentinel2.size());


// ==========================================================
// 5. DEFINE SENTINEL-2 CLOUD MASKING FUNCTION
// ==========================================================

// Scene Classification Layer (SCL) classes removed:
//
// 0  = No data
// 1  = Saturated or defective pixels
// 3  = Cloud shadows
// 8  = Medium probability clouds
// 9  = High probability clouds
// 10 = Thin cirrus
// 11 = Snow or ice

function maskSentinel2(image) {

  var scl = image.select('SCL');

  var cloudMask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  return image
    .updateMask(cloudMask)
    .select([
      'B2',
      'B3',
      'B4',
      'B8',
      'B11',
      'B12'
    ])
    .copyProperties(image, [
      'system:time_start',
      'CLOUDY_PIXEL_PERCENTAGE',
      'system:index'
    ]);
}


// ==========================================================
// 6. APPLY SENTINEL-2 CLOUD MASKING
// ==========================================================

var sentinel2Clean = sentinel2.map(maskSentinel2);

print(
  'Sentinel-2 images prepared:',
  sentinel2Clean.size()
);

print(
  'Sentinel-2 preprocessed bands:',
  sentinel2Clean.first().bandNames()
);


// ==========================================================
// 7. DISPLAY SENTINEL-1 SAMPLE IMAGE
// ==========================================================

var s1Sample = ee.Image(
  sentinel1Clean.first()
).clip(studyGeometry);

Map.centerObject(studyArea, 8);

Map.addLayer(
  s1Sample.select('VV'),
  {
    min: -25,
    max: 0,
    palette: ['000000', '777777', 'FFFFFF']
  },
  'Step 4 - Sentinel-1 VV Sample',
  false
);

Map.addLayer(
  s1Sample.select('VH'),
  {
    min: -30,
    max: -5,
    palette: ['000000', '777777', 'FFFFFF']
  },
  'Step 4 - Sentinel-1 VH Sample',
  false
);


// ==========================================================
// 8. DISPLAY CLOUD-MASKED SENTINEL-2 SAMPLE
// ==========================================================

// Select a relatively clear Sentinel-2 image from 2025.

var s2Sample = ee.Image(
  sentinel2Clean
    .filterDate('2025-01-01', '2026-01-01')
    .sort('CLOUDY_PIXEL_PERCENTAGE')
    .first()
).clip(studyGeometry);


// Natural colour display

Map.addLayer(
  s2Sample,
  {
    bands: ['B4', 'B3', 'B2'],
    min: 0,
    max: 3000,
    gamma: 1.2
  },
  'Step 4 - Cloud-Masked Sentinel-2',
  false
);


// False colour display

Map.addLayer(
  s2Sample,
  {
    bands: ['B8', 'B4', 'B3'],
    min: 0,
    max: 4000,
    gamma: 1.2
  },
  'Step 4 - Sentinel-2 False Colour',
  false
);


// ==========================================================
// 9. STEP 4 COMPLETION
// ==========================================================

print('==========================================');

print('STEP 4 COMPLETED');

print('Sentinel-1 VV and VH bands prepared.');

print('Sentinel-2 cloud masking applied.');

print('Sentinel-1 period: 2016–2026');

print('Sentinel-2 period: 2017–2026');

print('Both collections are ready for compositing.');

print('==========================================');

/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 * SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
 *
 * STEP 5: GENERATE 10-DAY SATELLITE COMPOSITES
 *
 * PROCESSING STRATEGY:
 * To avoid Google Earth Engine memory errors, this step
 * processes 2025 as a demonstration year.
 *
 * STEP ACTIVITIES:
 * 1. Load the study area.
 * 2. Load Sentinel-1 data.
 * 3. Load Sentinel-2 data.
 * 4. Apply Sentinel-2 cloud masking.
 * 5. Generate 2025 10-day composites.
 * 6. Calculate NDVI.
 * 7. Calculate Kondoa and Bahi NDVI statistics.
 * 8. Generate an NDVI time-series graph.
 * 9. Display satellite maps.
 * 10. Print observation availability.
 *
 * NOTE:
 * The remaining years will be processed separately to
 * avoid exceeding Earth Engine memory limits.
 *******************************************************************************/


// ==========================================================
// 1. LOAD THE STUDY AREA
// ==========================================================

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

print('Study-area wards:', studyArea.size());


// ==========================================================
// 2. LOAD SENTINEL-1 SAR DATA
// ==========================================================

var sentinel1Clean = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(studyGeometry)
  .filterDate('2016-01-01', '2027-01-01')
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(ee.Filter.eq('resolution_meters', 10))
  .filter(ee.Filter.listContains(
    'transmitterReceiverPolarisation', 'VV'
  ))
  .filter(ee.Filter.listContains(
    'transmitterReceiverPolarisation', 'VH'
  ))
  .select(['VV', 'VH']);

print(
  'Sentinel-1 images available:',
  sentinel1Clean.size()
);


// ==========================================================
// 3. LOAD SENTINEL-2 OPTICAL DATA
// ==========================================================

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterBounds(studyGeometry)
  .filterDate('2017-01-01', '2027-01-01')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80))
  .select([
    'B2', 'B3', 'B4',
    'B8', 'B11', 'B12', 'SCL'
  ]);

print(
  'Sentinel-2 images available:',
  sentinel2.size()
);


// ==========================================================
// 4. APPLY SENTINEL-2 CLOUD MASK
// ==========================================================

function maskSentinel2(image) {

  var scl = image.select('SCL');

  var cloudMask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  return image
    .updateMask(cloudMask)
    .select([
      'B2', 'B3', 'B4',
      'B8', 'B11', 'B12'
    ])
    .copyProperties(image, [
      'system:time_start',
      'CLOUDY_PIXEL_PERCENTAGE'
    ]);
}

var sentinel2Clean = sentinel2.map(maskSentinel2);

print(
  'Cloud-masked Sentinel-2 images:',
  sentinel2Clean.size()
);


// ==========================================================
// 5. CREATE 2025 10-DAY OBSERVATION PERIODS
// ==========================================================

// We process one year at a time.
// Each month has three dekadal periods.

var periods2025 = [];

for (var month = 1; month <= 12; month++) {

  for (var dekad = 1; dekad <= 3; dekad++) {

    var startDay = (dekad - 1) * 10 + 1;

    var startDate = new Date(
      Date.UTC(2025, month - 1, startDay)
    );

    var endDate;

    if (dekad === 3) {

      endDate = new Date(
        Date.UTC(2025, month, 1)
      );

    } else {

      endDate = new Date(
        Date.UTC(2025, month - 1, startDay + 10)
      );

    }

    var startString = startDate.toISOString().slice(0, 10);
    var endString = endDate.toISOString().slice(0, 10);

    periods2025.push(
      ee.Feature(null, {

        'YEAR': 2025,
        'MONTH': month,
        'DEKAD': dekad,
        'START_DATE': startString,
        'END_DATE': endString

      })
    );

  }

}

var dekadalPeriods2025 = ee.FeatureCollection(periods2025);

print(
  'Number of 2025 dekadal periods:',
  dekadalPeriods2025.size()
);


// ==========================================================
// 6. GENERATE SENTINEL-1 10-DAY COMPOSITES FOR 2025
// ==========================================================

// Calculate median VV and VH values for each period.

var s1Dekadal2025 = ee.ImageCollection.fromImages(

  dekadalPeriods2025.toList(36).map(function (feature) {

    var period = ee.Feature(feature);

    var start = ee.Date(period.get('START_DATE'));
    var end = ee.Date(period.get('END_DATE'));

    var images = sentinel1Clean.filterDate(start, end);

    var count = images.size();

    var emptyImage = ee.Image.constant([0, 0])
      .rename(['VV', 'VH'])
      .updateMask(ee.Image.constant(0));

    var composite = ee.Image(
      ee.Algorithms.If(
        count.gt(0),
        images.median(),
        emptyImage
      )
    );

    return composite
      .clip(studyGeometry)
      .set('system:time_start', start.millis())
      .set('YEAR', 2025)
      .set('MONTH', period.get('MONTH'))
      .set('DEKAD', period.get('DEKAD'))
      .set('IMAGE_COUNT', count);

  })

);

print(
  '2025 Sentinel-1 dekadal periods created:',
  s1Dekadal2025.size()
);


// ==========================================================
// 7. GENERATE SENTINEL-2 10-DAY COMPOSITES FOR 2025
// ==========================================================

// Calculate median reflectance for each period.

var s2Dekadal2025 = ee.ImageCollection.fromImages(

  dekadalPeriods2025.toList(36).map(function (feature) {

    var period = ee.Feature(feature);

    var start = ee.Date(period.get('START_DATE'));
    var end = ee.Date(period.get('END_DATE'));

    var images = sentinel2Clean.filterDate(start, end);

    var count = images.size();

    var emptyImage = ee.Image.constant([
      0, 0, 0, 0, 0, 0
    ])
      .rename([
        'B2', 'B3', 'B4',
        'B8', 'B11', 'B12'
      ])
      .updateMask(ee.Image.constant(0));

    var composite = ee.Image(
      ee.Algorithms.If(
        count.gt(0),
        images.median(),
        emptyImage
      )
    );

    return composite
      .clip(studyGeometry)
      .set('system:time_start', start.millis())
      .set('YEAR', 2025)
      .set('MONTH', period.get('MONTH'))
      .set('DEKAD', period.get('DEKAD'))
      .set('IMAGE_COUNT', count);

  })

);

print(
  '2025 Sentinel-2 dekadal periods created:',
  s2Dekadal2025.size()
);


// ==========================================================
// 8. CALCULATE NDVI FOR 2025
// ==========================================================

// NDVI = (NIR - RED) / (NIR + RED)
// Sentinel-2 NIR = B8
// Sentinel-2 RED = B4

var ndvi2025 = s2Dekadal2025.map(function (image) {

  var ndvi = image.normalizedDifference([
    'B8', 'B4'
  ]).rename('NDVI');

  return ndvi
    .copyProperties(image, [
      'system:time_start',
      'YEAR',
      'MONTH',
      'DEKAD',
      'IMAGE_COUNT'
    ]);

});

print(
  '2025 NDVI composites created:',
  ndvi2025.size()
);


// ==========================================================
// 9. CALCULATE NDVI STATISTICS FOR KONDOA AND BAHI
// ==========================================================

// Use 3000 m working scale for the district-level graph.
// This reduces the processing load.

var ndviStatistics = dekadalPeriods2025.map(function (feature) {

  var period = ee.Feature(feature);

  var start = ee.Date(period.get('START_DATE'));
  var end = ee.Date(period.get('END_DATE'));

  var images = sentinel2Clean.filterDate(start, end);

  var count = images.size();

  var emptyNDVI = ee.Image.constant(0)
    .rename('NDVI')
    .updateMask(ee.Image.constant(0));

  var composite = ee.Image(
    ee.Algorithms.If(
      count.gt(0),
      images.median().normalizedDifference(['B8', 'B4'])
        .rename('NDVI'),
      emptyNDVI
    )
  );

  var kondoaMean = composite.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: kondoaGeometry,

    scale: 3000,

    maxPixels: 1e9,

    tileScale: 4

  }).get('NDVI');

  var bahiMean = composite.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: bahiGeometry,

    scale: 3000,

    maxPixels: 1e9,

    tileScale: 4

  }).get('NDVI');

  return period.set({

    'S2_IMAGE_COUNT': count,

    'KONDOA_NDVI': kondoaMean,

    'BAHI_NDVI': bahiMean

  });

});

print(
  '2025 NDVI statistical table:',
  ndviStatistics
);


// ==========================================================
// 10. GENERATE NDVI TIME-SERIES GRAPH
// ==========================================================

// The graph uses the calculated statistical table.
// It does not repeatedly process the full satellite images.

var ndviChart = ui.Chart.feature.byFeature({

  features: ndviStatistics,

  xProperty: 'START_DATE',

  yProperties: [
    'KONDOA_NDVI',
    'BAHI_NDVI'
  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day NDVI Variation in Kondoa and Bahi (2025)',

    hAxis: {
      title: 'Observation period',
      slantedText: true,
      slantedTextAngle: 60
    },

    vAxis: {
      title: 'Mean NDVI',
      viewWindow: {
        min: -0.2,
        max: 0.8
      }
    },

    lineWidth: 2,

    pointSize: 3,

    interpolateNulls: false,

    series: {
      0: { lineWidth: 2 },
      1: { lineWidth: 2 }
    }

  });

print('2025 NDVI time-series graph:', ndviChart);


// ==========================================================
// 11. GENERATE SENTINEL-1 OBSERVATION AVAILABILITY TABLE
// ==========================================================

var s1Availability2025 = dekadalPeriods2025.map(function (feature) {

  var period = ee.Feature(feature);

  var start = ee.Date(period.get('START_DATE'));
  var end = ee.Date(period.get('END_DATE'));

  var count = sentinel1Clean
    .filterDate(start, end)
    .size();

  return period.set({
    'SENTINEL1_IMAGES': count
  });

});

print(
  '2025 Sentinel-1 availability:',
  s1Availability2025
);


// ==========================================================
// 12. GENERATE SENTINEL-2 OBSERVATION AVAILABILITY TABLE
// ==========================================================

var s2Availability2025 = dekadalPeriods2025.map(function (feature) {

  var period = ee.Feature(feature);

  var start = ee.Date(period.get('START_DATE'));
  var end = ee.Date(period.get('END_DATE'));

  var count = sentinel2Clean
    .filterDate(start, end)
    .size();

  return period.set({
    'SENTINEL2_IMAGES': count
  });

});

print(
  '2025 Sentinel-2 availability:',
  s2Availability2025
);


// ==========================================================
// 13. DISPLAY A SENTINEL-1 MAP
// ==========================================================

// Use March 2025 as a demonstration month.
// Three 10-day periods are combined for this map.

var s1March2025 = sentinel1Clean.filterDate(
  '2025-03-01',
  '2025-04-01'
);

var s1MarchComposite = s1March2025
  .median()
  .clip(studyGeometry);

Map.addLayer(
  s1MarchComposite.select('VV'),
  {
    min: -25,
    max: 0
  },
  'March 2025 Sentinel-1 VV'
);

Map.addLayer(
  s1MarchComposite.select('VH'),
  {
    min: -30,
    max: -5
  },
  'March 2025 Sentinel-1 VH',
  false
);


// ==========================================================
// 14. DISPLAY SENTINEL-2 MAPS
// ==========================================================

// Use March 2025 as a demonstration month.

var s2MarchComposite = sentinel2Clean
  .filterDate('2025-03-01', '2025-04-01')
  .median()
  .clip(studyGeometry);


// Natural colour map.

Map.addLayer(
  s2MarchComposite.select(['B4', 'B3', 'B2']),
  {
    min: 0,
    max: 3000,
    gamma: 1.2
  },
  'March 2025 Sentinel-2 Natural Colour'
);


// False colour map.

Map.addLayer(
  s2MarchComposite.select(['B8', 'B4', 'B3']),
  {
    min: 0,
    max: 4000,
    gamma: 1.2
  },
  'March 2025 Sentinel-2 False Colour',
  false
);


// March 2025 NDVI map.

var marchNDVI = s2MarchComposite
  .normalizedDifference(['B8', 'B4'])
  .rename('NDVI');

Map.addLayer(
  marchNDVI,
  {
    min: -0.2,
    max: 0.8,
    palette: [
      'brown',
      'yellow',
      'orange',
      'lightgreen',
      'green',
      'darkgreen'
    ]
  },
  'March 2025 NDVI'
);


// ==========================================================
// 15. DISPLAY STUDY AREA BOUNDARIES
// ==========================================================

Map.addLayer(
  kondoa.style({
    color: '00FF00',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Kondoa Boundary'
);

Map.addLayer(
  bahi.style({
    color: 'FF8800',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Bahi Boundary'
);

Map.centerObject(studyArea, 8);


// ==========================================================
// 16. STEP 5 COMPLETION SUMMARY
// ==========================================================

print('======================================');

print('STEP 5 PROCESSING SUMMARY');

print('Study year: 2025');

print('Number of 10-day periods: 36');

print('Sentinel-1 composites: 36');

print('Sentinel-2 composites: 36');

print('NDVI composites: 36');

print('Kondoa and Bahi NDVI statistics calculated.');

print('NDVI graph generated.');

print('Satellite maps displayed.');

print('Observation availability tables generated.');

print('======================================');

print('STEP 5 COMPLETED.');

/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.2: INTEGRATED SENTINEL-1 AND SENTINEL-2 REMOTE SENSING
 *
 * STEP 6: CHIRPS RAINFALL ACQUISITION AND DEKADAL RAINFALL ANALYSIS
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania
 *
 * ANALYSIS PERIOD:
 * Annual data availability: 2016–2026
 * Detailed dekadal analysis: 2025
 *
 * DEKADAL PERIODS:
 * Dekad 1: Day 1–10
 * Dekad 2: Day 11–20
 * Dekad 3: Day 21–end of month
 *
 * OUTPUTS:
 * 1. Study-area boundaries
 * 2. CHIRPS annual data availability table and chart
 * 3. 2025 dekadal rainfall table
 * 4. Kondoa and Bahi rainfall comparison graph
 * 5. Combined study-area rainfall graph
 * 6. Monthly rainfall summary and comparison graph
 * 7. March 2025 rainfall map
 * 8. CSV exports
 *
 * IMPORTANT:
 * This step is self-contained and does not depend on variables
 * declared in Steps 1–5.
 *******************************************************************************/


// ==========================================================
// 1. LOAD AND PREPARE THE STUDY AREA
// ==========================================================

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

print('STEP 6: STUDY AREA');
print('Total study-area wards:', studyArea.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());


// ==========================================================
// 2. LOAD CHIRPS DAILY RAINFALL DATA
// ==========================================================

// CHIRPS daily rainfall is measured in millimetres.

var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
  .filterDate('2016-01-01', '2027-01-01')
  .filterBounds(studyGeometry)
  .select('precipitation');

print('STEP 6: CHIRPS DATA ACQUISITION');
print('CHIRPS daily images:', chirps.size());
print('First CHIRPS image:', chirps.first());


// ==========================================================
// 3. CHECK ANNUAL DATA AVAILABILITY (2016–2026)
// ==========================================================

var years = ee.List.sequence(2016, 2026);

var annualAvailability = ee.FeatureCollection(
  years.map(function (year) {

    year = ee.Number(year);

    var startDate = ee.Date.fromYMD(year, 1, 1);
    var endDate = startDate.advance(1, 'year');

    var annualCollection = chirps.filterDate(
      startDate,
      endDate
    );

    return ee.Feature(null, {

      'YEAR': year,

      'AVAILABLE_DAILY_IMAGES': annualCollection.size()

    });

  })
);

print('Annual CHIRPS data availability:', annualAvailability);


// Annual data availability chart.

var annualChart = ui.Chart.feature.byFeature(
  annualAvailability,
  'YEAR',
  ['AVAILABLE_DAILY_IMAGES']
)
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Annual CHIRPS Daily Image Availability (2016–2026)',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Number of daily images',
      minValue: 0
    },

    legend: {
      position: 'none'
    },

    height: 350

  });

print('Annual rainfall data availability chart:', annualChart);


// ==========================================================
// 4. CREATE 2025 DEKADAL PERIODS
// ==========================================================

// Generate 36 dekadal periods for 2025.

var periods2025 = [];

for (var month = 1; month <= 12; month++) {

  for (var dekad = 1; dekad <= 3; dekad++) {

    var startDay = (dekad - 1) * 10 + 1;

    var startDate = new Date(
      Date.UTC(2025, month - 1, startDay)
    );

    var endDate;

    if (dekad === 3) {

      endDate = new Date(
        Date.UTC(2025, month, 1)
      );

    } else {

      endDate = new Date(
        Date.UTC(2025, month - 1, startDay + 10)
      );

    }

    periods2025.push(
      ee.Feature(null, {

        'YEAR': 2025,

        'MONTH': month,

        'DEKAD': dekad,

        'START_DATE': startDate.toISOString().slice(0, 10),

        'END_DATE': endDate.toISOString().slice(0, 10)

      })
    );

  }

}

var dekadalPeriods2025 = ee.FeatureCollection(periods2025);

print('STEP 6: DEKADAL PERIODS');
print('Number of 2025 dekadal periods:', dekadalPeriods2025.size());
print('First dekadal period:', dekadalPeriods2025.first());


// ==========================================================
// 5. CALCULATE DEKADAL RAINFALL TOTALS
// ==========================================================

// Sum daily rainfall within each dekadal period.
// Calculate mean rainfall for Kondoa, Bahi and the combined area.
//
// CHIRPS resolution is approximately 5.5 km.
// Analysis scale: 6,000 metres.

var rainfallResults = dekadalPeriods2025.map(function (feature) {

  var startDate = ee.Date(feature.get('START_DATE'));
  var endDate = ee.Date(feature.get('END_DATE'));

  var periodCollection = chirps.filterDate(
    startDate,
    endDate
  );

  var imageCount = periodCollection.size();

  // Total rainfall during the dekad.
  var rainfallImage = periodCollection.sum()
    .rename('RAIN_MM')
    .clip(studyGeometry);

  // Mean rainfall in Kondoa.
  var kondoaRainfall = rainfallImage.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: kondoaGeometry,

    scale: 6000,

    maxPixels: 1e10,

    tileScale: 4

  }).get('RAIN_MM');

  // Mean rainfall in Bahi.
  var bahiRainfall = rainfallImage.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: bahiGeometry,

    scale: 6000,

    maxPixels: 1e10,

    tileScale: 4

  }).get('RAIN_MM');

  // Mean rainfall across the combined study area.
  var combinedRainfall = rainfallImage.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: studyGeometry,

    scale: 6000,

    maxPixels: 1e10,

    tileScale: 4

  }).get('RAIN_MM');

  return feature.set({

    'AVAILABLE_DAILY_IMAGES': imageCount,

    'KONDOA_RAIN_MM': kondoaRainfall,

    'BAHI_RAIN_MM': bahiRainfall,

    'COMBINED_RAIN_MM': combinedRainfall

  });

});

print('STEP 6: 2025 DEKADAL RAINFALL RESULTS');
print('Dekadal rainfall table:', rainfallResults);
print('First rainfall result:', rainfallResults.first());


// ==========================================================
// 6. CREATE READABLE DEKADAL DATE LABELS
// ==========================================================

// Replace long dates with readable labels.
// Examples:
// Jan 1–10
// Jan 11–20
// Jan 21–31

var monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr',
  'May', 'Jun', 'Jul', 'Aug',
  'Sep', 'Oct', 'Nov', 'Dec'
];

var rainfallChartData = rainfallResults.map(function (feature) {

  var month = ee.Number(feature.get('MONTH'));
  var dekad = ee.Number(feature.get('DEKAD'));

  var monthName = ee.String(
    ee.List(monthNames).get(month.subtract(1))
  );

  var monthEndDay = ee.Number(
    ee.Date.fromYMD(2025, month, 1)
      .advance(1, 'month')
      .advance(-1, 'day')
      .get('day')
  );

  var dateLabel = ee.String(
    ee.Algorithms.If(

      dekad.eq(1),

      monthName.cat(' 1–10'),

      ee.Algorithms.If(

        dekad.eq(2),

        monthName.cat(' 11–20'),

        monthName.cat(' 21–').cat(monthEndDay.format('%d'))

      )

    )
  );

  return feature.set('PERIOD_LABEL', dateLabel);

});

print('Readable dekadal labels:', rainfallChartData);


// ==========================================================
// 7. CREATE KONDOA AND BAHI RAINFALL COMPARISON GRAPH
// ==========================================================

// Compare the 10-day mean rainfall between both districts.

var dekadalRainfallChart = ui.Chart.feature.byFeature({

  features: rainfallChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [
    'KONDOA_RAIN_MM',
    'BAHI_RAIN_MM'
  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day Rainfall Comparison: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1,

      textStyle: {
        fontSize: 9
      }

    },

    vAxis: {

      title: 'Mean rainfall (mm)',

      minValue: 0

    },

    lineWidth: 2,

    pointSize: 4,

    series: {

      0: {
        labelInLegend: 'Kondoa'
      },

      1: {
        labelInLegend: 'Bahi'
      }

    },

    legend: {
      position: 'bottom'
    },

    height: 500,

    chartArea: {

      width: '85%',

      height: '65%'

    }

  });

print('10-day rainfall comparison chart:', dekadalRainfallChart);


// ==========================================================
// 8. CREATE COMBINED STUDY-AREA RAINFALL GRAPH
// ==========================================================

// Display mean rainfall across the combined study area.

var combinedRainfallChart = ui.Chart.feature.byFeature({

  features: rainfallChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: ['COMBINED_RAIN_MM']

})
  .setChartType('ColumnChart')
  .setOptions({

    title: '10-Day Mean Rainfall Across Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1,

      textStyle: {
        fontSize: 9
      }

    },

    vAxis: {

      title: 'Mean rainfall (mm)',

      minValue: 0

    },

    legend: {
      position: 'none'
    },

    height: 500,

    chartArea: {

      width: '85%',

      height: '65%'

    }

  });

print('Combined study-area rainfall chart:', combinedRainfallChart);


// ==========================================================
// 9. CALCULATE MONTHLY RAINFALL TOTALS
// ==========================================================

// Sum the three dekadal rainfall values for each month.
// Also record how many dekads have valid rainfall results.

var months = ee.List.sequence(1, 12);

var monthlyRainfall = ee.FeatureCollection(

  months.map(function (month) {

    month = ee.Number(month);

    var monthlyPeriods = rainfallResults.filter(
      ee.Filter.eq('MONTH', month)
    );

    var kondoaTotal = monthlyPeriods.aggregate_sum(
      'KONDOA_RAIN_MM'
    );

    var bahiTotal = monthlyPeriods.aggregate_sum(
      'BAHI_RAIN_MM'
    );

    var combinedTotal = monthlyPeriods.aggregate_sum(
      'COMBINED_RAIN_MM'
    );

    var availablePeriods = monthlyPeriods.filter(
      ee.Filter.notNull(['COMBINED_RAIN_MM'])
    ).size();

    return ee.Feature(null, {

      'MONTH': month,

      'KONDOA_MONTHLY_RAIN_MM': kondoaTotal,

      'BAHI_MONTHLY_RAIN_MM': bahiTotal,

      'COMBINED_MONTHLY_RAIN_MM': combinedTotal,

      'AVAILABLE_DEKADS': availablePeriods

    });

  })

);

print('STEP 6: MONTHLY RAINFALL SUMMARY');
print('Monthly rainfall table:', monthlyRainfall);


// ==========================================================
// 10. CREATE MONTHLY RAINFALL COMPARISON GRAPH
// ==========================================================

// Compare monthly rainfall totals between the districts.

var monthlyRainfallChart = ui.Chart.feature.byFeature({

  features: monthlyRainfall,

  xProperty: 'MONTH',

  yProperties: [

    'KONDOA_MONTHLY_RAIN_MM',

    'BAHI_MONTHLY_RAIN_MM'

  ]

})
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Monthly Rainfall Comparison: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Month',

      ticks: [
        { v: 1, f: 'January' },
        { v: 2, f: 'February' },
        { v: 3, f: 'March' },
        { v: 4, f: 'April' },
        { v: 5, f: 'May' },
        { v: 6, f: 'June' },
        { v: 7, f: 'July' },
        { v: 8, f: 'August' },
        { v: 9, f: 'September' },
        { v: 10, f: 'October' },
        { v: 11, f: 'November' },
        { v: 12, f: 'December' }
      ]

    },

    vAxis: {

      title: 'Monthly rainfall (mm)',

      minValue: 0

    },

    series: {

      0: {
        labelInLegend: 'Kondoa'
      },

      1: {
        labelInLegend: 'Bahi'
      }

    },

    legend: {
      position: 'bottom'
    },

    height: 450

  });

print('Monthly rainfall comparison chart:', monthlyRainfallChart);


// ==========================================================
// 11. GENERATE MARCH 2025 RAINFALL MAP
// ==========================================================

// Calculate total rainfall during March 2025.

var marchRainfallCollection = chirps.filterDate(
  '2025-03-01',
  '2025-04-01'
);

var marchRainfall = marchRainfallCollection.sum()
  .rename('RAIN_MM')
  .clip(studyGeometry);

print('STEP 6: MARCH 2025 RAINFALL');
print('March daily images:', marchRainfallCollection.size());


// ==========================================================
// 12. DISPLAY MAPS
// ==========================================================

// Clear the map and centre it on the study area.

Map.clear();

Map.centerObject(studyArea, 8);


// Kondoa boundary.
Map.addLayer(

  kondoa.style({

    color: 'red',

    fillColor: '00000000',

    width: 2

  }),

  {},

  'Kondoa Boundary'

);


// Bahi boundary.
Map.addLayer(

  bahi.style({

    color: 'blue',

    fillColor: '00000000',

    width: 2

  }),

  {},

  'Bahi Boundary'

);


// March 2025 rainfall.
Map.addLayer(

  marchRainfall,

  {

    min: 0,

    max: 250,

    palette: [

      'ffffff',

      'c6dbef',

      '6baed6',

      '2171b5',

      '08306b'

    ]

  },

  'March 2025 Total Rainfall (mm)'

);


// Study-area ward boundaries.
Map.addLayer(

  studyArea.style({

    color: 'black',

    fillColor: '00000000',

    width: 1

  }),

  {},

  'Study Area Wards'

);


// ==========================================================
// 13. EXPORT RAINFALL TABLES TO GOOGLE DRIVE
// ==========================================================

// Export dekadal rainfall results.

Export.table.toDrive({

  collection: rainfallResults,

  description: 'AGE418_2025_Dekadal_Rainfall',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Dekadal_Rainfall',

  fileFormat: 'CSV'

});


// Export monthly rainfall results.

Export.table.toDrive({

  collection: monthlyRainfall,

  description: 'AGE418_2025_Monthly_Rainfall',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Monthly_Rainfall',

  fileFormat: 'CSV'

});


// Export annual CHIRPS availability.

Export.table.toDrive({

  collection: annualAvailability,

  description: 'AGE418_CHIRPS_Annual_Availability',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_CHIRPS_Annual_Availability',

  fileFormat: 'CSV'

});


// ==========================================================
// 14. STEP 6 COMPLETION SUMMARY
// ==========================================================

print('==========================================');

print('STEP 6 COMPLETED');

print('CHIRPS rainfall acquisition and analysis');

print('Study area: Kondoa and Bahi');

print('Annual availability: 2016–2026');

print('Detailed rainfall analysis: 2025');

print('Dekadal periods: 36');

print('Monthly periods: 12');

print('Exports: 3 CSV tables');

print('==========================================');


/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.2: INTEGRATED SENTINEL-1 AND SENTINEL-2 REMOTE SENSING
 *
 * STEP 7: ERA5-LAND CLIMATE DATA ACQUISITION AND DEKADAL SUMMARIES
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania
 *
 * ANALYSIS PERIOD:
 * Annual availability: 2016–2026
 * Detailed dekadal analysis: 2025
 *
 * CLIMATE VARIABLES:
 * 1. Mean air temperature
 * 2. Minimum air temperature
 * 3. Maximum air temperature
 * 4. Surface soil moisture
 * 5. Deeper soil moisture
 * 6. Wind speed
 *
 * OUTPUTS:
 * 1. Annual data availability table and chart
 * 2. 2025 dekadal climate statistics
 * 3. Temperature comparison graph
 * 4. Soil moisture comparison graph
 * 5. Wind speed comparison graph
 * 6. March 2025 temperature map
 * 7. March 2025 soil moisture map
 * 8. CSV exports
 *
 * IMPORTANT:
 * This step is self-contained.
 * It does not depend on variables from Steps 1–6.
 *******************************************************************************/


// ==========================================================
// 1. LOAD AND PREPARE THE STUDY AREA
// ==========================================================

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

print('STEP 7: STUDY AREA');

print('Total study-area wards:', studyArea.size());

print('Kondoa wards:', kondoa.size());

print('Bahi wards:', bahi.size());


// ==========================================================
// 2. LOAD ERA5-LAND DAILY CLIMATE DATA
// ==========================================================

// ERA5-Land Daily Aggregated dataset.

var era5 = ee.ImageCollection(
  'ECMWF/ERA5_LAND/DAILY_AGGR'
)
  .filterDate('2016-01-01', '2027-01-01')
  .filterBounds(studyGeometry);

print('STEP 7: ERA5-LAND DATA ACQUISITION');

print('ERA5-Land daily images:', era5.size());

print('First ERA5-Land image:', era5.first());

print('Available ERA5-Land bands:',
  era5.first().bandNames()
);


// ==========================================================
// 3. CHECK ANNUAL DATA AVAILABILITY (2016–2026)
// ==========================================================

// Count the number of available daily images for each year.

var years = ee.List.sequence(2016, 2026);

var annualClimateAvailability = ee.FeatureCollection(

  years.map(function (year) {

    year = ee.Number(year);

    var startDate = ee.Date.fromYMD(year, 1, 1);

    var endDate = startDate.advance(1, 'year');

    var annualCollection = era5.filterDate(
      startDate,
      endDate
    );

    return ee.Feature(null, {

      'YEAR': year,

      'AVAILABLE_DAILY_IMAGES': annualCollection.size()

    });

  })

);

print('Annual ERA5-Land availability:',
  annualClimateAvailability
);


// Annual availability chart.

var annualClimateChart = ui.Chart.feature.byFeature(

  annualClimateAvailability,

  'YEAR',

  ['AVAILABLE_DAILY_IMAGES']

)
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Annual ERA5-Land Climate Data Availability (2016–2026)',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Number of daily images',
      minValue: 0
    },

    legend: {
      position: 'none'
    },

    height: 350

  });

print('Annual ERA5-Land availability chart:',
  annualClimateChart
);


// ==========================================================
// 4. SELECT AND PREPROCESS CLIMATE VARIABLES
// ==========================================================

// Select the required ERA5-Land variables.
//
// Temperature is converted from Kelvin to degrees Celsius.
// Wind speed is calculated from the U and V wind components.
// Soil moisture is expressed as volume of water per volume of soil.

var climateClean = era5.map(function (image) {

  // Mean air temperature.
  var meanTemp = image.select('temperature_2m')
    .subtract(273.15)
    .rename('MEAN_TEMP_C');

  // Minimum air temperature.
  var minTemp = image.select('temperature_2m_min')
    .subtract(273.15)
    .rename('MIN_TEMP_C');

  // Maximum air temperature.
  var maxTemp = image.select('temperature_2m_max')
    .subtract(273.15)
    .rename('MAX_TEMP_C');

  // Soil moisture in the upper 7 cm.
  var soilMoisture1 = image.select(
    'volumetric_soil_water_layer_1'
  ).rename('SOIL_MOISTURE_L1');

  // Soil moisture between approximately 7 and 28 cm.
  var soilMoisture2 = image.select(
    'volumetric_soil_water_layer_2'
  ).rename('SOIL_MOISTURE_L2');

  // Calculate wind speed from eastward and northward components.
  var windSpeed = image.expression(

    'sqrt(u*u + v*v)',

    {

      'u': image.select('u_component_of_wind_10m'),

      'v': image.select('v_component_of_wind_10m')

    }

  ).rename('WIND_SPEED_MS');

  // Combine processed variables into one image.
  return ee.Image.cat([

    meanTemp,

    minTemp,

    maxTemp,

    soilMoisture1,

    soilMoisture2,

    windSpeed

  ])
    .copyProperties(image, ['system:time_start']);

});

print('STEP 7: PREPROCESSING');

print('Processed ERA5-Land images:', climateClean.size());

print('Processed climate bands:',
  climateClean.first().bandNames()
);


// ==========================================================
// 5. CREATE 2025 DEKADAL PERIODS
// ==========================================================

// Generate 36 dekadal periods for 2025.

var periods2025 = [];

for (var month = 1; month <= 12; month++) {

  for (var dekad = 1; dekad <= 3; dekad++) {

    var startDay = (dekad - 1) * 10 + 1;

    var startDate = new Date(
      Date.UTC(2025, month - 1, startDay)
    );

    var endDate;

    if (dekad === 3) {

      endDate = new Date(
        Date.UTC(2025, month, 1)
      );

    } else {

      endDate = new Date(
        Date.UTC(2025, month - 1, startDay + 10)
      );

    }

    periods2025.push(

      ee.Feature(null, {

        'YEAR': 2025,

        'MONTH': month,

        'DEKAD': dekad,

        'START_DATE': startDate.toISOString().slice(0, 10),

        'END_DATE': endDate.toISOString().slice(0, 10)

      })

    );

  }

}

var dekadalPeriods2025 = ee.FeatureCollection(periods2025);

print('STEP 7: DEKADAL PERIODS');

print('Number of 2025 dekadal periods:',
  dekadalPeriods2025.size()
);


// ==========================================================
// 6. CALCULATE DEKADAL CLIMATE STATISTICS
// ==========================================================

// Calculate mean climate conditions for each 10-day period.
//
// Temperature, soil moisture and wind speed are averaged
// across the daily images within each dekad.
//
// Spatial statistics use an approximately 12 km scale,
// consistent with the native ERA5-Land resolution.

var climateResults = dekadalPeriods2025.map(function (feature) {

  var startDate = ee.Date(feature.get('START_DATE'));

  var endDate = ee.Date(feature.get('END_DATE'));

  var periodCollection = climateClean.filterDate(
    startDate,
    endDate
  );

  var imageCount = periodCollection.size();

  // Calculate mean climate conditions for the dekad.
  var climateImage = periodCollection.mean()
    .clip(studyGeometry);

  // Calculate Kondoa climate statistics.
  var kondoaStats = climateImage.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: kondoaGeometry,

    scale: 12000,

    maxPixels: 1e10,

    tileScale: 4

  });

  // Calculate Bahi climate statistics.
  var bahiStats = climateImage.reduceRegion({

    reducer: ee.Reducer.mean(),

    geometry: bahiGeometry,

    scale: 12000,

    maxPixels: 1e10,

    tileScale: 4

  });

  return feature.set({

    'AVAILABLE_DAILY_IMAGES': imageCount,

    'KONDOA_MEAN_TEMP_C':
      kondoaStats.get('MEAN_TEMP_C'),

    'BAHI_MEAN_TEMP_C':
      bahiStats.get('MEAN_TEMP_C'),

    'KONDOA_MIN_TEMP_C':
      kondoaStats.get('MIN_TEMP_C'),

    'BAHI_MIN_TEMP_C':
      bahiStats.get('MIN_TEMP_C'),

    'KONDOA_MAX_TEMP_C':
      kondoaStats.get('MAX_TEMP_C'),

    'BAHI_MAX_TEMP_C':
      bahiStats.get('MAX_TEMP_C'),

    'KONDOA_SOIL_L1':
      kondoaStats.get('SOIL_MOISTURE_L1'),

    'BAHI_SOIL_L1':
      bahiStats.get('SOIL_MOISTURE_L1'),

    'KONDOA_SOIL_L2':
      kondoaStats.get('SOIL_MOISTURE_L2'),

    'BAHI_SOIL_L2':
      bahiStats.get('SOIL_MOISTURE_L2'),

    'KONDOA_WIND_MS':
      kondoaStats.get('WIND_SPEED_MS'),

    'BAHI_WIND_MS':
      bahiStats.get('WIND_SPEED_MS')

  });

});

print('STEP 7: DEKADAL CLIMATE RESULTS');

print('Dekadal climate table:', climateResults);

print('First climate result:', climateResults.first());


// ==========================================================
// 7. CREATE READABLE DEKADAL DATE LABELS
// ==========================================================

var monthNames = [

  'Jan', 'Feb', 'Mar', 'Apr',

  'May', 'Jun', 'Jul', 'Aug',

  'Sep', 'Oct', 'Nov', 'Dec'

];

var climateChartData = climateResults.map(function (feature) {

  var month = ee.Number(feature.get('MONTH'));

  var dekad = ee.Number(feature.get('DEKAD'));

  var monthName = ee.String(
    ee.List(monthNames).get(month.subtract(1))
  );

  var monthEndDay = ee.Number(

    ee.Date.fromYMD(2025, month, 1)

      .advance(1, 'month')

      .advance(-1, 'day')

      .get('day')

  );

  var dateLabel = ee.String(

    ee.Algorithms.If(

      dekad.eq(1),

      monthName.cat(' 1–10'),

      ee.Algorithms.If(

        dekad.eq(2),

        monthName.cat(' 11–20'),

        monthName.cat(' 21–').cat(
          monthEndDay.format('%d')
        )

      )

    )

  );

  return feature.set('PERIOD_LABEL', dateLabel);

});

print('Readable climate period labels:', climateChartData);


// ==========================================================
// 8. CREATE MEAN TEMPERATURE COMPARISON GRAPH
// ==========================================================

// Compare mean air temperature between Kondoa and Bahi.

var temperatureChart = ui.Chart.feature.byFeature({

  features: climateChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [

    'KONDOA_MEAN_TEMP_C',

    'BAHI_MEAN_TEMP_C'

  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day Mean Air Temperature: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1,

      textStyle: {
        fontSize: 9
      }

    },

    vAxis: {

      title: 'Mean air temperature (°C)'

    },

    lineWidth: 2,

    pointSize: 4,

    legend: {
      position: 'bottom'
    },

    height: 500

  });

print('Mean temperature comparison chart:', temperatureChart);


// ==========================================================
// 9. CREATE MINIMUM AND MAXIMUM TEMPERATURE GRAPH
// ==========================================================

// Compare average daily minimum and maximum temperatures.

var temperatureRangeChart = ui.Chart.feature.byFeature({

  features: climateChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [

    'KONDOA_MIN_TEMP_C',

    'KONDOA_MAX_TEMP_C',

    'BAHI_MIN_TEMP_C',

    'BAHI_MAX_TEMP_C'

  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Minimum and Maximum Air Temperature (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1

    },

    vAxis: {

      title: 'Temperature (°C)'

    },

    lineWidth: 2,

    pointSize: 2,

    legend: {
      position: 'bottom'
    },

    height: 500

  });

print('Minimum and maximum temperature chart:',
  temperatureRangeChart
);


// ==========================================================
// 10. CREATE SOIL MOISTURE COMPARISON GRAPH
// ==========================================================

// Compare surface soil moisture between Kondoa and Bahi.
//
// Volumetric soil moisture is expressed as m³/m³.

var soilMoistureChart = ui.Chart.feature.byFeature({

  features: climateChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [

    'KONDOA_SOIL_L1',

    'BAHI_SOIL_L1'

  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day Surface Soil Moisture: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1

    },

    vAxis: {

      title: 'Volumetric soil moisture (m³/m³)',

      minValue: 0

    },

    lineWidth: 2,

    pointSize: 4,

    legend: {
      position: 'bottom'
    },

    height: 500

  });

print('Surface soil moisture comparison chart:',
  soilMoistureChart
);


// ==========================================================
// 11. CREATE DEEPER SOIL MOISTURE GRAPH
// ==========================================================

// Compare soil moisture at approximately 7–28 cm depth.

var deeperSoilChart = ui.Chart.feature.byFeature({

  features: climateChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [

    'KONDOA_SOIL_L2',

    'BAHI_SOIL_L2'

  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day Deeper Soil Moisture: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1

    },

    vAxis: {

      title: 'Volumetric soil moisture (m³/m³)',

      minValue: 0

    },

    lineWidth: 2,

    pointSize: 4,

    legend: {
      position: 'bottom'
    },

    height: 500

  });

print('Deeper soil moisture comparison chart:',
  deeperSoilChart
);


// ==========================================================
// 12. CREATE WIND SPEED COMPARISON GRAPH
// ==========================================================

// Compare mean 10-metre wind speed between the districts.

var windChart = ui.Chart.feature.byFeature({

  features: climateChartData,

  xProperty: 'PERIOD_LABEL',

  yProperties: [

    'KONDOA_WIND_MS',

    'BAHI_WIND_MS'

  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: '10-Day Mean Wind Speed: Kondoa and Bahi (2025)',

    hAxis: {

      title: 'Dekadal period',

      slantedText: true,

      slantedTextAngle: 60,

      showTextEvery: 1

    },

    vAxis: {

      title: 'Wind speed (m/s)',

      minValue: 0

    },

    lineWidth: 2,

    pointSize: 4,

    legend: {
      position: 'bottom'
    },

    height: 500

  });

print('Wind speed comparison chart:', windChart);


// ==========================================================
// 13. GENERATE MARCH 2025 CLIMATE MAPS
// ==========================================================

// Select March 2025 daily climate images.

var marchClimateCollection = climateClean.filterDate(

  '2025-03-01',

  '2025-04-01'

);

// Calculate mean March climate conditions.

var marchClimate = marchClimateCollection.mean()
  .clip(studyGeometry);

print('STEP 7: MARCH 2025 CLIMATE');

print('March daily climate images:',
  marchClimateCollection.size()
);


// ==========================================================
// 14. DISPLAY CLIMATE MAPS
// ==========================================================

Map.clear();

Map.centerObject(studyArea, 8);


// Display district boundaries.

Map.addLayer(

  kondoa.style({

    color: 'red',

    fillColor: '00000000',

    width: 2

  }),

  {},

  'Kondoa Boundary'

);

Map.addLayer(

  bahi.style({

    color: 'blue',

    fillColor: '00000000',

    width: 2

  }),

  {},

  'Bahi Boundary'

);


// March mean temperature map.

Map.addLayer(

  marchClimate.select('MEAN_TEMP_C'),

  {

    min: 18,

    max: 32,

    palette: [

      '313695',

      '74add1',

      'ffffbf',

      'fdae61',

      'd73027'

    ]

  },

  'March 2025 Mean Temperature (°C)',

  false

);


// March surface soil moisture map.

Map.addLayer(

  marchClimate.select('SOIL_MOISTURE_L1'),

  {

    min: 0,

    max: 0.4,

    palette: [

      'f7fbff',

      'c6dbef',

      '6baed6',

      '2171b5',

      '08306b'

    ]

  },

  'March 2025 Surface Soil Moisture',

  true

);


// Study-area ward boundaries.

Map.addLayer(

  studyArea.style({

    color: 'black',

    fillColor: '00000000',

    width: 1

  }),

  {},

  'Study Area Wards'

);


// ==========================================================
// 15. EXPORT DEKADAL CLIMATE TABLE
// ==========================================================

// Export all 36 dekadal climate records.

Export.table.toDrive({

  collection: climateChartData,

  description: 'AGE418_2025_Dekadal_ERA5_Climate',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Dekadal_ERA5_Climate',

  fileFormat: 'CSV'

});


// ==========================================================
// 16. EXPORT ANNUAL DATA AVAILABILITY
// ==========================================================

Export.table.toDrive({

  collection: annualClimateAvailability,

  description: 'AGE418_ERA5_Annual_Availability',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_ERA5_Annual_Availability',

  fileFormat: 'CSV'

});


// ==========================================================
// 17. STEP 7 COMPLETION MESSAGE
// ==========================================================

print('==========================================');

print('STEP 7 COMPLETED');

print('ERA5-Land climate data acquisition');

print('Study area: Kondoa and Bahi');

print('Annual availability: 2016–2026');

print('Detailed climate analysis: 2025');

print('Dekadal periods: 36');

print('Climate variables: 6');

print('Exports: 2 CSV tables');

print('==========================================');

/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * STEP 8: MULTI-YEAR SATELLITE DATA EXPORT
 *
 * Study area: Kondoa and Bahi Districts, Dodoma, Tanzania.
 *
 * Study period:
 * Sentinel-1: 2016–2026
 * Sentinel-2: 2017–2026
 *
 * Products:
 * 1. Annual Sentinel-1 VV and VH composites.
 * 2. Annual Sentinel-2 natural-colour composites.
 * 3. Annual Sentinel-2 NDVI composites.
 *
 * Export format: GeoTIFF
 * Export scale: 100 metres
 *
 * Google Drive folder: AGE418_1.1_study_area
 *
 * NOTE:
 * 2026 is an incomplete year.
 *******************************************************************************/


// ============================================================================
// STEP 8.1: LOAD STUDY AREA
// ============================================================================

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var studyGeometry = studyArea.geometry();

print('STEP 8: STUDY AREA');

print('Total wards:', studyArea.size());

print(
  'Kondoa wards:',
  studyArea.filter(ee.Filter.eq('DISTRICT', 'Kondoa')).size()
);

print(
  'Bahi wards:',
  studyArea.filter(ee.Filter.eq('DISTRICT', 'Bahi')).size()
);


// ============================================================================
// STEP 8.2: DEFINE EXPORT SETTINGS
// ============================================================================

var exportFolder = 'AGE418_1.1_study_area';

var exportScale = 100;

var years = [
  2016, 2017, 2018, 2019, 2020, 2021,
  2022, 2023, 2024, 2025, 2026
];

print('STEP 8: STUDY PERIOD');

print('First year:', 2016);

print('Last year:', 2026);

print('Export scale:', exportScale, 'metres');


// ============================================================================
// STEP 8.3: PREPARE SENTINEL-2 CLOUD MASK FUNCTION
// ============================================================================

function maskSentinel2(image) {

  var scl = image.select('SCL');

  var cloudMask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  return image.updateMask(cloudMask)
    .select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12']);
}


// ============================================================================
// STEP 8.4: EXPORT ANNUAL SENTINEL-1 COMPOSITES
// ============================================================================

print('STEP 8: SENTINEL-1 ANNUAL EXPORTS');

years.forEach(function (year) {

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');

  var annualS1 = ee.ImageCollection('COPERNICUS/S1_GRD')
    .filterBounds(studyGeometry)
    .filterDate(startDate, endDate)
    .filter(ee.Filter.eq('instrumentMode', 'IW'))
    .filter(
      ee.Filter.listContains(
        'transmitterReceiverPolarisation',
        'VV'
      )
    )
    .filter(
      ee.Filter.listContains(
        'transmitterReceiverPolarisation',
        'VH'
      )
    )
    .select(['VV', 'VH']);

  print(
    'Sentinel-1 images - ' + year,
    annualS1.size()
  );

  var annualComposite = annualS1
    .median()
    .clip(studyGeometry);

  Export.image.toDrive({

    image: annualComposite,

    description: 'AGE418_S1_Annual_' + year,

    folder: exportFolder,

    fileNamePrefix: 'AGE418_Sentinel1_' + year,

    region: studyGeometry,

    scale: exportScale,

    maxPixels: 1e13

  });

});


// ============================================================================
// STEP 8.5: EXPORT ANNUAL SENTINEL-2 NATURAL-COLOUR COMPOSITES
// ============================================================================

// Sentinel-2 starts in 2017.
// Therefore, 2016 is excluded from this section.

var sentinel2Years = [
  2017, 2018, 2019, 2020, 2021,
  2022, 2023, 2024, 2025, 2026
];

print('STEP 8: SENTINEL-2 ANNUAL EXPORTS');

sentinel2Years.forEach(function (year) {

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');

  var annualS2 = ee.ImageCollection(
    'COPERNICUS/S2_SR_HARMONIZED'
  )
    .filterBounds(studyGeometry)
    .filterDate(startDate, endDate)
    .filter(
      ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
    )
    .map(maskSentinel2);

  print(
    'Sentinel-2 images - ' + year,
    annualS2.size()
  );

  var annualComposite = annualS2
    .median()
    .clip(studyGeometry);

  // Natural colour: Red, Green, Blue.

  var rgb = annualComposite
    .select(['B4', 'B3', 'B2']);

  Export.image.toDrive({

    image: rgb,

    description: 'AGE418_S2_RGB_Annual_' + year,

    folder: exportFolder,

    fileNamePrefix: 'AGE418_Sentinel2_RGB_' + year,

    region: studyGeometry,

    scale: exportScale,

    maxPixels: 1e13

  });

});


// ============================================================================
// STEP 8.6: EXPORT ANNUAL SENTINEL-2 NDVI COMPOSITES
// ============================================================================

print('STEP 8: ANNUAL NDVI EXPORTS');

sentinel2Years.forEach(function (year) {

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');

  var annualS2 = ee.ImageCollection(
    'COPERNICUS/S2_SR_HARMONIZED'
  )
    .filterBounds(studyGeometry)
    .filterDate(startDate, endDate)
    .filter(
      ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
    )
    .map(maskSentinel2);

  var annualComposite = annualS2
    .median()
    .clip(studyGeometry);

  var annualNDVI = annualComposite
    .normalizedDifference(['B8', 'B4'])
    .rename('NDVI');

  Export.image.toDrive({

    image: annualNDVI,

    description: 'AGE418_NDVI_Annual_' + year,

    folder: exportFolder,

    fileNamePrefix: 'AGE418_NDVI_' + year,

    region: studyGeometry,

    scale: exportScale,

    maxPixels: 1e13

  });

});


// ============================================================================
// STEP 8.7: COMPLETION MESSAGE
// ============================================================================

print('==========================================');

print('STEP 8: EXPORT TASKS CREATED');

print('Sentinel-1 annual exports: 11');

print('Sentinel-2 RGB annual exports: 10');

print('Annual NDVI exports: 10');

print('TOTAL EXPORT TASKS: 31');

print('Study period: 2016–2026');

print('Google Drive folder:', exportFolder);

print('Export scale:', exportScale, 'metres');

print('2026 data is incomplete.');

print('==========================================');



// ==========================================================
// AGE 418 - PRACTICAL ASSIGNMENT 1
// SECTION 1.2: SATELLITE AND CLIMATE DATA PROCESSING
// STEP 9: VEGETATION DYNAMICS AND CROPPING PATTERNS
// MEMORY-OPTIMISED ANNUAL PROCESSING
// ==========================================================


// ----------------------------------------------------------
// 1. SELECT THE YEAR TO ANALYSE
// ----------------------------------------------------------

// Change this value to analyse another year.
// Start with 2025.

var ANALYSIS_YEAR = 2025;


// ----------------------------------------------------------
// 2. LOAD THE STUDY AREA
// ----------------------------------------------------------

var studyArea = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

var kondoa = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

var bahi = studyArea.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

var studyGeometry = studyArea.geometry();

var kondoaGeometry = kondoa.geometry();

var bahiGeometry = bahi.geometry();

Map.centerObject(studyArea, 8);


// ----------------------------------------------------------
// 3. DEFINE THE ANNUAL STUDY PERIOD
// ----------------------------------------------------------

var startDate = ee.Date.fromYMD(
  ANALYSIS_YEAR, 1, 1
);

var endDate = startDate.advance(1, 'year');


// ----------------------------------------------------------
// 4. LOAD SENTINEL-2 DATA
// ----------------------------------------------------------

var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterDate(startDate, endDate)
  .filterBounds(studyGeometry)
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  )
  .select(['B4', 'B8', 'SCL']);

print('========== STEP 9: VEGETATION DYNAMICS ==========');

print('Analysis year:', ANALYSIS_YEAR);

print('Sentinel-2 image count:', sentinel2.size());


// ----------------------------------------------------------
// 5. APPLY CLOUD AND SHADOW MASKING
// ----------------------------------------------------------

function maskSentinel2(image) {

  var scl = image.select('SCL');

  var cloudMask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  return image.updateMask(cloudMask)
    .select(['B4', 'B8'])
    .copyProperties(image, ['system:time_start']);

}

var sentinel2Clean = sentinel2.map(maskSentinel2);


// ----------------------------------------------------------
// 6. CALCULATE NDVI
// ----------------------------------------------------------

var sentinel2NDVI = sentinel2Clean.map(function (image) {

  var ndvi = image.normalizedDifference(
    ['B8', 'B4']
  ).rename('NDVI');

  return ndvi.copyProperties(
    image,
    ['system:time_start']
  );

});

print('Cloud-masked images:', sentinel2Clean.size());


// ----------------------------------------------------------
// 7. CALCULATE MONTHLY NDVI STATISTICS
// ----------------------------------------------------------

// We calculate each month separately.
// Spatial scale: 6000 metres.
// This reduces processing demand.

var months = ee.List.sequence(1, 12);

var monthlyResults = ee.FeatureCollection(

  months.map(function (month) {

    month = ee.Number(month);

    var monthStart = ee.Date.fromYMD(
      ANALYSIS_YEAR,
      month,
      1
    );

    var monthEnd = monthStart.advance(1, 'month');

    var monthlyImages = sentinel2NDVI.filterDate(
      monthStart,
      monthEnd
    );

    var imageCount = monthlyImages.size();

    // Calculate monthly median NDVI.
    var monthlyComposite = monthlyImages.median();

    // Calculate mean NDVI for Kondoa.
    var kondoaMean = monthlyComposite.reduceRegion({

      reducer: ee.Reducer.mean(),

      geometry: kondoaGeometry,

      scale: 6000,

      maxPixels: 1e9,

      tileScale: 4

    }).get('NDVI');

    // Calculate mean NDVI for Bahi.
    var bahiMean = monthlyComposite.reduceRegion({

      reducer: ee.Reducer.mean(),

      geometry: bahiGeometry,

      scale: 6000,

      maxPixels: 1e9,

      tileScale: 4

    }).get('NDVI');

    return ee.Feature(null, {

      YEAR: ANALYSIS_YEAR,

      MONTH: month,

      DATE: monthStart.format('YYYY-MM'),

      IMAGE_COUNT: imageCount,

      KONDOA_NDVI: ee.Algorithms.If(
        imageCount.gt(0),
        kondoaMean,
        null
      ),

      BAHI_NDVI: ee.Algorithms.If(
        imageCount.gt(0),
        bahiMean,
        null
      )

    });

  })

);


// ----------------------------------------------------------
// 8. DISPLAY MONTHLY RESULTS
// ----------------------------------------------------------

print(
  'Monthly NDVI statistics:',
  monthlyResults
);

print(
  'Number of monthly records:',
  monthlyResults.size()
);


// ----------------------------------------------------------
// 9. CREATE MONTHLY VEGETATION DYNAMICS CHART
// ----------------------------------------------------------

var ndviChart = ui.Chart.feature.byFeature({

  features: monthlyResults,

  xProperty: 'DATE',

  yProperties: [
    'KONDOA_NDVI',
    'BAHI_NDVI'
  ]

})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly NDVI Vegetation Dynamics - ' + ANALYSIS_YEAR,

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'Mean NDVI',
      viewWindow: {
        min: -0.2,
        max: 1
      }
    },

    lineWidth: 2,

    pointSize: 4,

    legend: {
      position: 'bottom'
    },

    interpolateNulls: false

  });

print('Monthly NDVI chart:', ndviChart);


// ----------------------------------------------------------
// 10. DISPLAY A SAMPLE NDVI MAP
// ----------------------------------------------------------

// March 2025 map when analysing 2025.

var mapMonth = 3;

var mapStart = ee.Date.fromYMD(
  ANALYSIS_YEAR,
  mapMonth,
  1
);

var mapEnd = mapStart.advance(1, 'month');

var mapCollection = sentinel2NDVI.filterDate(
  mapStart,
  mapEnd
);

var mapImage = mapCollection.median().clip(studyGeometry);

Map.addLayer(

  mapImage,

  {
    min: -0.2,
    max: 0.8,

    palette: [
      'brown',
      'yellow',
      'lightgreen',
      'green',
      'darkgreen'
    ]

  },

  'March NDVI ' + ANALYSIS_YEAR,

  false

);


// ----------------------------------------------------------
// 11. EXPORT ANNUAL MONTHLY NDVI RESULTS
// ----------------------------------------------------------

Export.table.toDrive({

  collection: monthlyResults,

  description: 'AGE418_Monthly_NDVI_' + ANALYSIS_YEAR,

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_Monthly_NDVI_' + ANALYSIS_YEAR,

  fileFormat: 'CSV'

});


// ----------------------------------------------------------
// 12. COMPLETION MESSAGE
// ----------------------------------------------------------

print('STEP 9 ANNUAL PROCESSING SCRIPT FINISHED.');

print('Analysis year:', ANALYSIS_YEAR);

print('Spatial scale: 6000 metres.');

print('Monthly observations requested: 12.');

print('Missing observations are not replaced with zero.');

print('Check the Console for computation errors.');

print('Run the CSV export from the Tasks tab.');

/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.2: VEGETATION DYNAMICS AND CROPPING PATTERNS
 *
 * STEP 09B: MULTI-YEAR NDVI GRAPH ANALYSIS (2017–2026)
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania.
 *
 * PURPOSE:
 * 1. Compare monthly NDVI between Kondoa and Bahi.
 * 2. Calculate and compare annual mean NDVI.
 * 3. Examine average seasonal vegetation patterns.
 * 4. Export annual and seasonal NDVI summary tables.
 * 5. Check the completeness and uniqueness of the monthly dataset.
 *
 * DATA SOURCE:
 * Monthly NDVI tables generated in STEP 09.
 *
 * ANALYSIS PERIOD:
 * 2017–2026.
 *
 * IMPORTANT NOTES:
 * - The corrected 2017 data are entered directly below.
 * - The 2018–2026 tables are loaded from Earth Engine Assets.
 * - Missing observations remain null.
 * - Duplicate dates are checked.
 * - 2026 is treated as an incomplete year.
 *
 ******************************************************************************/


// ============================================================================
// STEP 1: LOAD AND PREPARE THE MONTHLY NDVI DATA
// ============================================================================

// --------------------------------------------------------------------------
// 1.1 CORRECTED 2017 MONTHLY NDVI DATA
// --------------------------------------------------------------------------

// The original uploaded 2017 asset contained incorrect records.
// These are the 12 original monthly observations from the successful
// 2017 annual processing run.

function make2017Row(date, kondoa, bahi) {

  var properties = {
    'DATE': date
  };

  // Add Kondoa NDVI only when an observation is available.
  if (kondoa !== null) {
    properties.KONDOA_NDVI = kondoa;
  }

  // Add Bahi NDVI only when an observation is available.
  if (bahi !== null) {
    properties.BAHI_NDVI = bahi;
  }

  return ee.Feature(null, properties);

}

var ndvi2017 = ee.FeatureCollection([

  make2017Row('2017-01', 0.284, 0.333),
  make2017Row('2017-02', 0.312, null),
  make2017Row('2017-03', null, null),
  make2017Row('2017-04', null, null),
  make2017Row('2017-05', null, 0.233),
  make2017Row('2017-06', null, 0.225),
  make2017Row('2017-07', 0.249, 0.196),
  make2017Row('2017-08', 0.204, 0.176),
  make2017Row('2017-09', 0.197, 0.168),
  make2017Row('2017-10', 0.187, 0.153),
  make2017Row('2017-11', null, 0.152),
  make2017Row('2017-12', 0.270, 0.151)

]);


// --------------------------------------------------------------------------
// 1.2 LOAD 2018–2026 MONTHLY NDVI TABLES
// --------------------------------------------------------------------------

var ndvi2018 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2018'
);

var ndvi2019 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2019'
);

var ndvi2020 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2020'
);

var ndvi2021 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2021'
);

var ndvi2022 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2022'
);

var ndvi2023 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2023'
);

var ndvi2024 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2024'
);

var ndvi2025 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2025'
);

var ndvi2026 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2026'
);


// ============================================================================
// STEP 2: COMBINE THE TEN YEARS OF NDVI DATA
// ============================================================================

// Merge the corrected 2017 data with the 2018–2026 tables.

var allNDVI = ndvi2017
  .merge(ndvi2018)
  .merge(ndvi2019)
  .merge(ndvi2020)
  .merge(ndvi2021)
  .merge(ndvi2022)
  .merge(ndvi2023)
  .merge(ndvi2024)
  .merge(ndvi2025)
  .merge(ndvi2026);


// Display the analysis information.

print('================================================');

print('STEP 09B: MULTI-YEAR NDVI GRAPH ANALYSIS');

print('Analysis period:', '2017–2026');

print('Total monthly records:', allNDVI.size());

print('Combined monthly NDVI table:', allNDVI.limit(15));

print('================================================');


// ============================================================================
// STEP 3: PREPARE MONTHLY NDVI RECORDS
// ============================================================================

// Extract the year and month from the DATE property.
// DATE format: YYYY-MM.
//
// These properties will be used for annual and seasonal calculations.

var preparedNDVI = allNDVI.map(function (feature) {

  var date = ee.String(feature.get('DATE'));

  var year = ee.Number.parse(
    date.slice(0, 4)
  );

  var month = ee.Number.parse(
    date.slice(5, 7)
  );

  return feature.set({

    'YEAR': year,

    'MONTH': month

  });

});

print('Prepared monthly NDVI records:', preparedNDVI.limit(15));


// ============================================================================
// STEP 4: GRAPH 1 - MONTHLY NDVI COMPARISON
// ============================================================================

// Compare the monthly vegetation dynamics of Kondoa and Bahi.
//
// The horizontal axis represents the month and year.
// The vertical axis represents mean NDVI.
//
// Missing observations are not interpolated.

var monthlyChart = ui.Chart.feature.byFeature({

  features: preparedNDVI.sort('DATE'),

  xProperty: 'DATE',

  yProperties: [
    'KONDOA_NDVI',
    'BAHI_NDVI'
  ]

})

  .setChartType('LineChart')

  .setOptions({

    title: 'Monthly NDVI Comparison: Kondoa and Bahi (2017–2026)',

    hAxis: {

      title: 'Month and Year',

      slantedText: true,

      slantedTextAngle: 60,

      textStyle: {
        fontSize: 9
      }

    },

    vAxis: {

      title: 'Mean NDVI',

      viewWindow: {
        min: -0.2,
        max: 1
      }

    },

    lineWidth: 2,

    pointSize: 2,

    legend: {
      position: 'bottom'
    },

    interpolateNulls: false,

    height: 450

  });

print('GRAPH 1: MONTHLY NDVI COMPARISON');

print(monthlyChart);


// ============================================================================
// STEP 5: CALCULATE ANNUAL MEAN NDVI
// ============================================================================

// Calculate the annual mean NDVI separately for Kondoa and Bahi.
//
// Only available monthly observations are included.
// Missing observations are excluded from the mean calculation.

var years = ee.List.sequence(2017, 2026);

var annualNDVI = ee.FeatureCollection(

  years.map(function (year) {

    year = ee.Number(year);

    // Select observations belonging to the current year.
    var yearlyData = preparedNDVI.filter(
      ee.Filter.eq('YEAR', year)
    );

    // Select available Kondoa observations.
    var kondoaData = yearlyData.filter(
      ee.Filter.notNull(['KONDOA_NDVI'])
    );

    // Select available Bahi observations.
    var bahiData = yearlyData.filter(
      ee.Filter.notNull(['BAHI_NDVI'])
    );

    // Calculate annual mean NDVI.
    var kondoaMean = kondoaData.aggregate_mean(
      'KONDOA_NDVI'
    );

    var bahiMean = bahiData.aggregate_mean(
      'BAHI_NDVI'
    );

    // Create annual summary feature.
    return ee.Feature(null, {

      'YEAR': year,

      'KONDOA_NDVI': kondoaMean,

      'BAHI_NDVI': bahiMean,

      'KONDOA_MONTHS': kondoaData.size(),

      'BAHI_MONTHS': bahiData.size()

    });

  })

);

print('ANNUAL MEAN NDVI STATISTICS:', annualNDVI);


// ============================================================================
// STEP 6: GRAPH 2 - ANNUAL MEAN NDVI COMPARISON
// ============================================================================

// Prepare the annual observations in long format.
//
// Each year has two records:
// 1. Kondoa
// 2. Bahi
//
// This chart structure was tested successfully in the previous run.


// --------------------------------------------------------------------------
// 6.1 PREPARE KONDOA ANNUAL DATA
// --------------------------------------------------------------------------

var annualKondoa = annualNDVI.map(function (feature) {

  return ee.Feature(null, {

    'YEAR_NUM': ee.Number(feature.get('YEAR')),

    'DISTRICT': 'Kondoa',

    'NDVI': feature.get('KONDOA_NDVI')

  });

});


// --------------------------------------------------------------------------
// 6.2 PREPARE BAHI ANNUAL DATA
// --------------------------------------------------------------------------

var annualBahi = annualNDVI.map(function (feature) {

  return ee.Feature(null, {

    'YEAR_NUM': ee.Number(feature.get('YEAR')),

    'DISTRICT': 'Bahi',

    'NDVI': feature.get('BAHI_NDVI')

  });

});


// --------------------------------------------------------------------------
// 6.3 COMBINE THE TWO DISTRICTS
// --------------------------------------------------------------------------

var annualLong = annualKondoa

  .merge(annualBahi)

  .filter(
    ee.Filter.notNull(['NDVI'])
  )

  .sort('YEAR_NUM');


print('GRAPH 2 ANNUAL CHART DATA:', annualLong);


// --------------------------------------------------------------------------
// 6.4 CREATE ANNUAL NDVI CHART
// --------------------------------------------------------------------------

var annualChart = ui.Chart.feature.groups({

  features: annualLong,

  xProperty: 'YEAR_NUM',

  yProperty: 'NDVI',

  seriesProperty: 'DISTRICT'

})

  .setChartType('LineChart')

  .setOptions({

    title: 'Annual Mean NDVI: Kondoa and Bahi (2017–2026)',

    hAxis: {

      title: 'Year',

      format: '####',

      gridlines: {
        count: 10
      }

    },

    vAxis: {

      title: 'Annual Mean NDVI',

      viewWindow: {
        min: 0,
        max: 1
      }

    },

    lineWidth: 2,

    pointSize: 6,

    legend: {
      position: 'bottom'
    },

    height: 400

  });

print('GRAPH 2: ANNUAL MEAN NDVI');

print(annualChart);


// ============================================================================
// STEP 7: CALCULATE AVERAGE SEASONAL NDVI
// ============================================================================

// Calculate the average NDVI for each calendar month across all years.
//
// For example:
// January represents the average of all available January observations
// from 2017 to 2026.
//
// This helps identify the general seasonal vegetation pattern.

var months = ee.List.sequence(1, 12);

var seasonalNDVI = ee.FeatureCollection(

  months.map(function (month) {

    month = ee.Number(month);

    // Select observations belonging to the current month.
    var monthlyData = preparedNDVI.filter(
      ee.Filter.eq('MONTH', month)
    );

    // Select available Kondoa observations.
    var kondoaData = monthlyData.filter(
      ee.Filter.notNull(['KONDOA_NDVI'])
    );

    // Select available Bahi observations.
    var bahiData = monthlyData.filter(
      ee.Filter.notNull(['BAHI_NDVI'])
    );

    // Calculate average seasonal NDVI.
    return ee.Feature(null, {

      'MONTH': month,

      'KONDOA_NDVI': kondoaData.aggregate_mean(
        'KONDOA_NDVI'
      ),

      'BAHI_NDVI': bahiData.aggregate_mean(
        'BAHI_NDVI'
      ),

      'KONDOA_OBSERVATIONS': kondoaData.size(),

      'BAHI_OBSERVATIONS': bahiData.size()

    });

  })

);

print('AVERAGE SEASONAL NDVI STATISTICS:', seasonalNDVI);


// ============================================================================
// STEP 8: GRAPH 3 - SEASONAL VEGETATION PATTERN
// ============================================================================

// Compare the average monthly NDVI pattern between the districts.
//
// The horizontal axis represents January to December.
// The vertical axis represents average monthly NDVI.

var seasonalChart = ui.Chart.feature.byFeature({

  features: seasonalNDVI,

  xProperty: 'MONTH',

  yProperties: [
    'KONDOA_NDVI',
    'BAHI_NDVI'
  ]

})

  .setChartType('LineChart')

  .setOptions({

    title: 'Average Seasonal NDVI Pattern (2017–2026)',

    hAxis: {

      title: 'Month',

      ticks: [

        { v: 1, f: 'January' },

        { v: 2, f: 'February' },

        { v: 3, f: 'March' },

        { v: 4, f: 'April' },

        { v: 5, f: 'May' },

        { v: 6, f: 'June' },

        { v: 7, f: 'July' },

        { v: 8, f: 'August' },

        { v: 9, f: 'September' },

        { v: 10, f: 'October' },

        { v: 11, f: 'November' },

        { v: 12, f: 'December' }

      ]

    },

    vAxis: {

      title: 'Average Monthly NDVI',

      viewWindow: {
        min: -0.2,
        max: 1
      }

    },

    lineWidth: 3,

    pointSize: 6,

    legend: {
      position: 'bottom'
    },

    height: 400

  });

print('GRAPH 3: SEASONAL NDVI PATTERN');

print(seasonalChart);


// ============================================================================
// STEP 9: EXPORT ANNUAL AND SEASONAL NDVI SUMMARY TABLES
// ============================================================================

// --------------------------------------------------------------------------
// 9.1 EXPORT ANNUAL MEAN NDVI
// --------------------------------------------------------------------------

Export.table.toDrive({

  collection: annualNDVI,

  description: 'AGE418_Annual_Mean_NDVI_2017_2026',

  folder: 'AGE418_1.1_study_area',

  fileFormat: 'CSV'

});


// --------------------------------------------------------------------------
// 9.2 EXPORT SEASONAL MEAN NDVI
// --------------------------------------------------------------------------

Export.table.toDrive({

  collection: seasonalNDVI,

  description: 'AGE418_Seasonal_Mean_NDVI_2017_2026',

  folder: 'AGE418_1.1_study_area',

  fileFormat: 'CSV'

});


// ============================================================================
// STEP 10: DATA QUALITY AND COMPLETENESS CHECKS
// ============================================================================

// Check the number of records in each yearly table.

print('================================================');

print('NDVI DATA QUALITY CHECKS');

print('2017 records:', ndvi2017.size());

print('2018 records:', ndvi2018.size());

print('2019 records:', ndvi2019.size());

print('2020 records:', ndvi2020.size());

print('2021 records:', ndvi2021.size());

print('2022 records:', ndvi2022.size());

print('2023 records:', ndvi2023.size());

print('2024 records:', ndvi2024.size());

print('2025 records:', ndvi2025.size());

print('2026 records:', ndvi2026.size());


// --------------------------------------------------------------------------
// 10.1 CHECK TOTAL RECORDS
// --------------------------------------------------------------------------

print(
  'TOTAL MONTHLY RECORDS:',
  preparedNDVI.size()
);


// --------------------------------------------------------------------------
// 10.2 CHECK UNIQUE MONTHLY DATES
// --------------------------------------------------------------------------

var uniqueDates = preparedNDVI
  .aggregate_array('DATE')
  .distinct();

print(
  'UNIQUE MONTHLY DATES:',
  uniqueDates.size()
);


// --------------------------------------------------------------------------
// 10.3 CHECK EXPECTED RECORD COUNT
// --------------------------------------------------------------------------

print(
  'EXPECTED MONTHLY RECORDS:',
  120
);


// --------------------------------------------------------------------------
// 10.4 CHECK ANNUAL SUMMARY RECORDS
// --------------------------------------------------------------------------

print(
  'ANNUAL SUMMARY RECORDS:',
  annualNDVI.size()
);


// --------------------------------------------------------------------------
// 10.5 CHECK SEASONAL SUMMARY RECORDS
// --------------------------------------------------------------------------

print(
  'SEASONAL SUMMARY RECORDS:',
  seasonalNDVI.size()
);


// --------------------------------------------------------------------------
// 10.6 INSPECT CORRECTED 2017 DATA
// --------------------------------------------------------------------------

var dates2017 = ndvi2017.aggregate_array('DATE');

print(
  'CORRECTED 2017 MONTHLY DATES:',
  dates2017
);

print(
  '2017 UNIQUE DATES:',
  ee.List(dates2017).distinct().size()
);

print(
  'FIRST 2017 RECORD:',
  ndvi2017.first()
);


// ============================================================================
// STEP 11: FINAL PROCESSING SUMMARY
// ============================================================================

print('================================================');

print('STEP 09B PROCESSING COMPLETED');

print('Analysis period:', '2017–2026');

print('Districts analysed:', 'Kondoa and Bahi');

print('Yearly datasets combined:', 10);

print('Expected monthly observations:', 120);

print('Expected annual observations:', 10);

print('Expected seasonal observations:', 12);

print('Graphs created:', 3);

print('Graph 1:', 'Monthly NDVI comparison');

print('Graph 2:', 'Annual mean NDVI comparison');

print('Graph 3:', 'Average seasonal NDVI pattern');

print('Annual export:', 'Created');

print('Seasonal export:', 'Created');

print('Missing observations:', 'Preserved as null');

print('2026:', 'Incomplete year');

print('================================================');

print('OPEN THE TASKS TAB TO RUN THE TWO CSV EXPORTS.');

print('STEP 09B SCRIPT FINISHED.');

print('================================================');


/*******************************************************************************
 * END OF STEP 09B
 *******************************************************************************/


/*******************************************************************************
 * AGE 418 - PRACTICAL ASSIGNMENT 1
 * SECTION 1.2: CROPPING PATTERNS AND VEGETATION DYNAMICS
 *
 * STEP 10: CLIMATE–VEGETATION RELATIONSHIP ANALYSIS
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania.
 *
 * ANALYSIS PERIOD:
 * January–December 2025.
 *
 * DATA SOURCES:
 * 1. Sentinel-2 NDVI: Existing monthly NDVI asset.
 * 2. CHIRPS Daily: Rainfall.
 * 3. ERA5-Land Daily Aggregated: Temperature, soil moisture and wind.
 *
 * MAIN OBJECTIVES:
 * 1. Compare monthly rainfall and vegetation greenness.
 * 2. Compare temperature and vegetation greenness.
 * 3. Compare soil moisture and vegetation greenness.
 * 4. Calculate Pearson correlation coefficients.
 * 5. Compare climate–vegetation relationships in Kondoa and Bahi.
 *
 * IMPORTANT:
 * Climate data are model/satellite estimates, not direct weather-station
 * measurements. Correlation does not establish causation.
 *******************************************************************************/


// ============================================================================
// PART 1: STUDY AREA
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

print('========== STEP 10: STUDY AREA ==========');

print('Total wards:', studyArea.size());
print('Kondoa wards:', kondoa.size());
print('Bahi wards:', bahi.size());


// ============================================================================
// PART 2: ANALYSIS PERIOD
// ============================================================================

var START_DATE = '2025-01-01';
var END_DATE = '2026-01-01';

var YEAR = 2025;

print('========== STEP 10: ANALYSIS PERIOD ==========');

print('Analysis year:', YEAR);
print('Start date:', START_DATE);
print('End date:', '2025-12-31');


// ============================================================================
// PART 3: LOAD MONTHLY NDVI DATA
// ============================================================================

var ndvi2025 = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/AGE418_Monthly_NDVI_2025'
);

print('========== STEP 10: NDVI DATA ==========');

print('Monthly NDVI records:', ndvi2025.size());


// ============================================================================
// PART 4: CHIRPS RAINFALL ACQUISITION
// ============================================================================

var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
  .filterDate(START_DATE, END_DATE)
  .filterBounds(studyGeometry)
  .select('precipitation');

print('========== STEP 10: CHIRPS RAINFALL ==========');

print('CHIRPS daily images:', chirps.size());


// ============================================================================
// PART 5: ERA5-LAND CLIMATE DATA ACQUISITION
// ============================================================================

var era5 = ee.ImageCollection('ECMWF/ERA5_LAND/DAILY_AGGR')
  .filterDate(START_DATE, END_DATE)
  .filterBounds(studyGeometry);

print('========== STEP 10: ERA5-LAND CLIMATE ==========');

print('ERA5-Land daily images:', era5.size());

print('ERA5-Land first image:', era5.first());


// ============================================================================
// PART 6: PREPARE MONTHLY CLIMATE DATA
// ============================================================================

/*
 * Rainfall:
 * Monthly sum of daily CHIRPS precipitation.
 *
 * Temperature:
 * Monthly mean of daily mean temperature.
 *
 * Soil moisture:
 * Monthly mean of daily soil moisture.
 *
 * Wind:
 * Monthly mean of daily calculated wind speed.
 *
 * Spatial reduction:
 * Kondoa and Bahi district mean values.
 */

var monthlyClimate = ee.FeatureCollection(
  ee.List.sequence(1, 12).map(function (month) {

    month = ee.Number(month);

    var start = ee.Date.fromYMD(YEAR, month, 1);
    var end = start.advance(1, 'month');

    // ------------------------------------------------------------------------
    // 6A. MONTHLY RAINFALL
    // ------------------------------------------------------------------------

    var monthlyRainfall = chirps
      .filterDate(start, end)
      .sum()
      .rename('RAINFALL');

    var kondoaRainfall = monthlyRainfall.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 6000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('RAINFALL');

    var bahiRainfall = monthlyRainfall.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 6000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('RAINFALL');


    // ------------------------------------------------------------------------
    // 6B. MONTHLY ERA5-LAND CLIMATE
    // ------------------------------------------------------------------------

    var monthlyEra = era5.filterDate(start, end);

    // Monthly mean temperature in degrees Celsius.
    var meanTemperature = monthlyEra
      .select('temperature_2m')
      .mean()
      .subtract(273.15)
      .rename('MEAN_TEMP');

    // Monthly mean minimum temperature in degrees Celsius.
    var minimumTemperature = monthlyEra
      .select('temperature_2m_min')
      .mean()
      .subtract(273.15)
      .rename('MIN_TEMP');

    // Monthly mean maximum temperature in degrees Celsius.
    var maximumTemperature = monthlyEra
      .select('temperature_2m_max')
      .mean()
      .subtract(273.15)
      .rename('MAX_TEMP');

    // Monthly mean surface soil moisture.
    var surfaceSoilMoisture = monthlyEra
      .select('volumetric_soil_water_layer_1')
      .mean()
      .rename('SURFACE_SOIL_MOISTURE');

    // Monthly mean deeper soil moisture.
    var deeperSoilMoisture = monthlyEra
      .select('volumetric_soil_water_layer_2')
      .mean()
      .rename('DEEP_SOIL_MOISTURE');

    // Calculate daily wind speed before calculating its monthly mean.
    var monthlyWind = monthlyEra.map(function (image) {

      var u = image.select('u_component_of_wind_10m');
      var v = image.select('v_component_of_wind_10m');

      var windSpeed = u.pow(2)
        .add(v.pow(2))
        .sqrt()
        .rename('WIND_SPEED');

      return windSpeed.copyProperties(
        image,
        ['system:time_start']
      );

    }).mean();


    // ------------------------------------------------------------------------
    // 6C. EXTRACT KONDOA CLIMATE STATISTICS
    // ------------------------------------------------------------------------

    var kondoaTemp = meanTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MEAN_TEMP');

    var kondoaMinTemp = minimumTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MIN_TEMP');

    var kondoaMaxTemp = maximumTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MAX_TEMP');

    var kondoaSurface = surfaceSoilMoisture.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('SURFACE_SOIL_MOISTURE');

    var kondoaDeep = deeperSoilMoisture.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('DEEP_SOIL_MOISTURE');

    var kondoaWind = monthlyWind.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('WIND_SPEED');


    // ------------------------------------------------------------------------
    // 6D. EXTRACT BAHI CLIMATE STATISTICS
    // ------------------------------------------------------------------------

    var bahiTemp = meanTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MEAN_TEMP');

    var bahiMinTemp = minimumTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MIN_TEMP');

    var bahiMaxTemp = maximumTemperature.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('MAX_TEMP');

    var bahiSurface = surfaceSoilMoisture.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('SURFACE_SOIL_MOISTURE');

    var bahiDeep = deeperSoilMoisture.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('DEEP_SOIL_MOISTURE');

    var bahiWind = monthlyWind.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: 12000,
      maxPixels: 1e9,
      tileScale: 4
    }).get('WIND_SPEED');


    // ------------------------------------------------------------------------
    // 6E. CREATE MONTHLY CLIMATE RECORD
    // ------------------------------------------------------------------------

    return ee.Feature(null, {

      'YEAR': YEAR,
      'MONTH': month,
      'DATE': start.format('YYYY-MM'),

      'KONDOA_RAINFALL': kondoaRainfall,
      'BAHI_RAINFALL': bahiRainfall,

      'KONDOA_MEAN_TEMP': kondoaTemp,
      'BAHI_MEAN_TEMP': bahiTemp,

      'KONDOA_MIN_TEMP': kondoaMinTemp,
      'BAHI_MIN_TEMP': bahiMinTemp,

      'KONDOA_MAX_TEMP': kondoaMaxTemp,
      'BAHI_MAX_TEMP': bahiMaxTemp,

      'KONDOA_SURFACE_SOIL': kondoaSurface,
      'BAHI_SURFACE_SOIL': bahiSurface,

      'KONDOA_DEEP_SOIL': kondoaDeep,
      'BAHI_DEEP_SOIL': bahiDeep,

      'KONDOA_WIND': kondoaWind,
      'BAHI_WIND': bahiWind

    });

  })
);

print('========== STEP 10: MONTHLY CLIMATE RESULTS ==========');

print('Monthly climate records:', monthlyClimate.size());

print('Monthly climate table:', monthlyClimate);


// ============================================================================
// PART 7: COMBINE NDVI AND CLIMATE DATA
// ============================================================================

var joinCondition = ee.Filter.equals({
  leftField: 'MONTH',
  rightField: 'MONTH'
});

var joinedData = ee.Join.inner().apply(
  ndvi2025,
  monthlyClimate,
  joinCondition
);

var combinedData = ee.FeatureCollection(
  joinedData.map(function (item) {

    var ndvi = ee.Feature(item.get('primary'));
    var climate = ee.Feature(item.get('secondary'));

    return ee.Feature(null, ndvi.toDictionary())
      .set(climate.toDictionary());

  })
).sort('MONTH');

print('========== STEP 10: COMBINED DATA ==========');

print('Combined monthly records:', combinedData.size());

print('Combined NDVI and climate table:', combinedData);


// ============================================================================
// PART 8: GRAPH 1 - RAINFALL AND NDVI
// ============================================================================

print('========== GRAPH 1: RAINFALL AND NDVI ==========');

var rainfallChart = ui.Chart.feature.byFeature({
  features: combinedData,
  xProperty: 'DATE',
  yProperties: [
    'KONDOA_RAINFALL',
    'BAHI_RAINFALL'
  ]
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Rainfall: Kondoa and Bahi (2025)',

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'Rainfall (mm)'
    },

    lineWidth: 2,
    pointSize: 4

  });

print(rainfallChart);


var rainfallNdviChart = ui.Chart.feature.byFeature({
  features: combinedData,
  xProperty: 'DATE',
  yProperties: [
    'KONDOA_NDVI',
    'BAHI_NDVI'
  ]
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly NDVI: Kondoa and Bahi (2025)',

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'NDVI'
    },

    lineWidth: 2,
    pointSize: 4

  });

print(rainfallNdviChart);


// ============================================================================
// PART 9: GRAPH 2 - TEMPERATURE AND NDVI
// ============================================================================

print('========== GRAPH 2: TEMPERATURE AND NDVI ==========');

var temperatureChart = ui.Chart.feature.byFeature({
  features: combinedData,
  xProperty: 'DATE',
  yProperties: [
    'KONDOA_MEAN_TEMP',
    'BAHI_MEAN_TEMP'
  ]
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Mean Temperature (2025)',

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'Temperature (°C)'
    },

    lineWidth: 2,
    pointSize: 4

  });

print(temperatureChart);


// ============================================================================
// PART 10: GRAPH 3 - SOIL MOISTURE
// ============================================================================

print('========== GRAPH 3: SOIL MOISTURE ==========');

var soilMoistureChart = ui.Chart.feature.byFeature({
  features: combinedData,
  xProperty: 'DATE',
  yProperties: [
    'KONDOA_SURFACE_SOIL',
    'BAHI_SURFACE_SOIL'
  ]
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Surface Soil Moisture (2025)',

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'Volumetric Soil Moisture (m³/m³)'
    },

    lineWidth: 2,
    pointSize: 4

  });

print(soilMoistureChart);


// ============================================================================
// PART 11: GRAPH 4 - DEEPER SOIL MOISTURE
// ============================================================================

print('========== GRAPH 4: DEEPER SOIL MOISTURE ==========');

var deepSoilChart = ui.Chart.feature.byFeature({
  features: combinedData,
  xProperty: 'DATE',
  yProperties: [
    'KONDOA_DEEP_SOIL',
    'BAHI_DEEP_SOIL'
  ]
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Monthly Deeper Soil Moisture (2025)',

    hAxis: {
      title: 'Month',
      slantedText: true,
      slantedTextAngle: 45
    },

    vAxis: {
      title: 'Volumetric Soil Moisture (m³/m³)'
    },

    lineWidth: 2,
    pointSize: 4

  });

print(deepSoilChart);


// ============================================================================
// PART 12: PEARSON CORRELATION ANALYSIS
// ============================================================================

/*
 * Pearson correlation coefficient:
 *
 * r ranges from -1 to +1.
 *
 * Positive r:
 * Both variables tend to increase together.
 *
 * Negative r:
 * One variable tends to decrease as the other increases.
 *
 * Values near zero:
 * Weak linear association.
 *
 * IMPORTANT:
 * Only 12 monthly observations are available.
 * These correlations are exploratory and do not establish causation.
 */

print('========== STEP 10: PEARSON CORRELATIONS ==========');


function calculateCorrelation(collection, climateProperty, ndviProperty) {

  var validData = collection.filter(
    ee.Filter.notNull([
      climateProperty,
      ndviProperty
    ])
  );

  var result = validData.reduceColumns({
    reducer: ee.Reducer.pearsonsCorrelation(),
    selectors: [
      climateProperty,
      ndviProperty
    ]
  });

  print(
    climateProperty + ' vs ' + ndviProperty,
    result
  );

  print(
    'Valid observations: ' + climateProperty + ' vs ' + ndviProperty,
    validData.size()
  );

}


// --------------------------------------------------------------------------
// 12A. KONDOA CORRELATIONS
// --------------------------------------------------------------------------

print('---------- KONDOA CORRELATIONS ----------');

calculateCorrelation(
  combinedData,
  'KONDOA_RAINFALL',
  'KONDOA_NDVI'
);

calculateCorrelation(
  combinedData,
  'KONDOA_MEAN_TEMP',
  'KONDOA_NDVI'
);

calculateCorrelation(
  combinedData,
  'KONDOA_SURFACE_SOIL',
  'KONDOA_NDVI'
);

calculateCorrelation(
  combinedData,
  'KONDOA_DEEP_SOIL',
  'KONDOA_NDVI'
);


// --------------------------------------------------------------------------
// 12B. BAHI CORRELATIONS
// --------------------------------------------------------------------------

print('---------- BAHI CORRELATIONS ----------');

calculateCorrelation(
  combinedData,
  'BAHI_RAINFALL',
  'BAHI_NDVI'
);

calculateCorrelation(
  combinedData,
  'BAHI_MEAN_TEMP',
  'BAHI_NDVI'
);

calculateCorrelation(
  combinedData,
  'BAHI_SURFACE_SOIL',
  'BAHI_NDVI'
);

calculateCorrelation(
  combinedData,
  'BAHI_DEEP_SOIL',
  'BAHI_NDVI'
);


// ============================================================================
// PART 13: EXPORT COMBINED MONTHLY DATA
// ============================================================================

Export.table.toDrive({

  collection: combinedData,

  description: 'AGE418_2025_Climate_Vegetation_Relationship',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Climate_Vegetation_Relationship',

  fileFormat: 'CSV'

});


// ============================================================================
// PART 14: FINAL QUALITY CHECKS
// ============================================================================

print('========== STEP 10: FINAL QUALITY CHECKS ==========');

print('NDVI records:', ndvi2025.size());

print('Climate records:', monthlyClimate.size());

print('Combined records:', combinedData.size());

print('Expected monthly records:', 12);

print('Analysis year:', YEAR);

print('Spatial scale for rainfall:', '6000 metres');

print('Spatial scale for ERA5-Land:', '12000 metres');

print('Export task created.');

print('STEP 10 PROCESSING FINISHED.');

/*******************************************************************************
 * STEP 10B: DISPLAY PEARSON CORRELATION COEFFICIENTS
 *
 * Purpose:
 * Display the actual Pearson correlation coefficients and
 * p-values for Kondoa and Bahi.
 *******************************************************************************/

function showCorrelation(collection, climateProperty, ndviProperty) {

  var validData = collection.filter(
    ee.Filter.notNull([
      climateProperty,
      ndviProperty
    ])
  );

  var result = validData.reduceColumns({
    reducer: ee.Reducer.pearsonsCorrelation(),
    selectors: [
      climateProperty,
      ndviProperty
    ]
  });

  print('----------------------------------------');

  print('Relationship:', climateProperty + ' vs ' + ndviProperty);

  print('Pearson correlation (r):',
    result.get('correlation'));

  print('P-value:',
    result.get('p-value'));

  print('Number of observations:',
    validData.size());
}


// KONDOA

print('========== KONDOA CORRELATIONS ==========');

showCorrelation(combinedData, 'KONDOA_RAINFALL', 'KONDOA_NDVI');

showCorrelation(combinedData, 'KONDOA_MEAN_TEMP', 'KONDOA_NDVI');

showCorrelation(combinedData, 'KONDOA_SURFACE_SOIL', 'KONDOA_NDVI');

showCorrelation(combinedData, 'KONDOA_DEEP_SOIL', 'KONDOA_NDVI');


// BAHI

print('========== BAHI CORRELATIONS ==========');

showCorrelation(combinedData, 'BAHI_RAINFALL', 'BAHI_NDVI');

showCorrelation(combinedData, 'BAHI_MEAN_TEMP', 'BAHI_NDVI');

showCorrelation(combinedData, 'BAHI_SURFACE_SOIL', 'BAHI_NDVI');

showCorrelation(combinedData, 'BAHI_DEEP_SOIL', 'BAHI_NDVI');

/*******************************************************************************
 * AGE 418 - Practical Assignment 1
 * STEP 11: ONE-MONTH LAGGED CLIMATE–VEGETATION CORRELATION
 *
 * Study area: Kondoa and Bahi, Dodoma, Tanzania
 * Analysis year: 2025
 *
 * Author: W. W. Kusekwa
 *
 * PURPOSE:
 * Examine relationships between previous-month climate conditions
 * and current-month vegetation greenness (NDVI).
 *
 * DATA:
 * Monthly results obtained from STEP 10.
 *
 * ANALYSIS:
 * 1. Previous-month rainfall vs current-month NDVI
 * 2. Previous-month surface soil moisture vs current-month NDVI
 * 3. Previous-month deeper soil moisture vs current-month NDVI
 *
 * NOTE:
 * This analysis uses 11 monthly pairs (February–December 2025).
 *******************************************************************************/


// ================================================================
// STEP 1: MONTHLY DATA FROM STEP 10
// ================================================================

var months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];


// NDVI: January to December

var ndviKondoa = [
  0.525, 0.527, 0.462, 0.537, 0.559, 0.393,
  0.321, 0.270, 0.236, 0.209, 0.225, 0.233
];

var ndviBahi = [
  0.369, 0.416, 0.368, 0.368, 0.222, 0.201,
  0.165, 0.150, 0.141, 0.132, 0.139, 0.151
];


// Rainfall (mm)

var rainKondoa = [
  118.415, 30.339, 154.600, 91.542, 39.910, 3.174,
  0.795, 0, 0, 8.030, 11.552, 103.546
];

var rainBahi = [
  203.108, 47.724, 127.293, 33.322, 5.196, 0.305,
  0.176, 0, 0, 0.592, 15.659, 141.070
];


// Surface soil moisture (m3/m3)

var surfaceKondoa = [
  0.177, 0.148, 0.211, 0.274, 0.203, 0.105,
  0.095, 0.093, 0.091, 0.093, 0.093, 0.162
];

var surfaceBahi = [
  0.347, 0.292, 0.350, 0.353, 0.237, 0.213,
  0.212, 0.212, 0.212, 0.212, 0.218, 0.283
];


// Deeper soil moisture (m3/m3)

var deepKondoa = [
  0.183, 0.186, 0.199, 0.278, 0.215, 0.154,
  0.131, 0.123, 0.120, 0.119, 0.118, 0.149
];

var deepBahi = [
  0.352, 0.325, 0.357, 0.384, 0.288, 0.272,
  0.269, 0.267, 0.265, 0.263, 0.262, 0.286
];


// ================================================================
// STEP 2: CREATE LAGGED MONTHLY RECORDS
// ================================================================

// Previous-month climate is paired with current-month NDVI.
// January climate is paired with February NDVI.
// November climate is paired with December NDVI.

var laggedRecords = [];

for (var i = 0; i < 11; i++) {

  laggedRecords.push(ee.Feature(null, {

    PREVIOUS_MONTH: months[i],
    CURRENT_MONTH: months[i + 1],

    KONDOA_RAINFALL: rainKondoa[i],
    KONDOA_SURFACE: surfaceKondoa[i],
    KONDOA_DEEP: deepKondoa[i],
    KONDOA_NDVI: ndviKondoa[i + 1],

    BAHI_RAINFALL: rainBahi[i],
    BAHI_SURFACE: surfaceBahi[i],
    BAHI_DEEP: deepBahi[i],
    BAHI_NDVI: ndviBahi[i + 1]

  }));

}

var laggedData = ee.FeatureCollection(laggedRecords);

print('STEP 11: LAGGED ANALYSIS');
print('Number of monthly pairs:', laggedData.size());
print('Lagged monthly records:', laggedData);


// ================================================================
// STEP 3: PEARSON CORRELATION FUNCTION
// ================================================================

function calculateCorrelation(collection, climateBand, ndviBand) {

  var result = collection.reduceColumns({

    reducer: ee.Reducer.pearsonsCorrelation(),

    selectors: [climateBand, ndviBand]

  });

  return result;

}


// ================================================================
// STEP 4: KONDOA LAGGED CORRELATIONS
// ================================================================

var kondoaRainCorrelation = calculateCorrelation(
  laggedData,
  'KONDOA_RAINFALL',
  'KONDOA_NDVI'
);

var kondoaSurfaceCorrelation = calculateCorrelation(
  laggedData,
  'KONDOA_SURFACE',
  'KONDOA_NDVI'
);

var kondoaDeepCorrelation = calculateCorrelation(
  laggedData,
  'KONDOA_DEEP',
  'KONDOA_NDVI'
);

print('KONDOA: PREVIOUS-MONTH RAINFALL vs CURRENT NDVI',
  kondoaRainCorrelation);

print('KONDOA: PREVIOUS-MONTH SURFACE SOIL MOISTURE vs CURRENT NDVI',
  kondoaSurfaceCorrelation);

print('KONDOA: PREVIOUS-MONTH DEEP SOIL MOISTURE vs CURRENT NDVI',
  kondoaDeepCorrelation);


// ================================================================
// STEP 5: BAHI LAGGED CORRELATIONS
// ================================================================

var bahiRainCorrelation = calculateCorrelation(
  laggedData,
  'BAHI_RAINFALL',
  'BAHI_NDVI'
);

var bahiSurfaceCorrelation = calculateCorrelation(
  laggedData,
  'BAHI_SURFACE',
  'BAHI_NDVI'
);

var bahiDeepCorrelation = calculateCorrelation(
  laggedData,
  'BAHI_DEEP',
  'BAHI_NDVI'
);

print('BAHI: PREVIOUS-MONTH RAINFALL vs CURRENT NDVI',
  bahiRainCorrelation);

print('BAHI: PREVIOUS-MONTH SURFACE SOIL MOISTURE vs CURRENT NDVI',
  bahiSurfaceCorrelation);

print('BAHI: PREVIOUS-MONTH DEEP SOIL MOISTURE vs CURRENT NDVI',
  bahiDeepCorrelation);


// ================================================================
// STEP 6: CREATE LAGGED CORRELATION SUMMARY TABLE
// ================================================================

var summary = ee.FeatureCollection([

  ee.Feature(null, {
    DISTRICT: 'Kondoa',
    CLIMATE_VARIABLE: 'Previous-month rainfall',
    CORRELATION: kondoaRainCorrelation.get('correlation'),
    P_VALUE: kondoaRainCorrelation.get('p-value')
  }),

  ee.Feature(null, {
    DISTRICT: 'Kondoa',
    CLIMATE_VARIABLE: 'Previous-month surface soil moisture',
    CORRELATION: kondoaSurfaceCorrelation.get('correlation'),
    P_VALUE: kondoaSurfaceCorrelation.get('p-value')
  }),

  ee.Feature(null, {
    DISTRICT: 'Kondoa',
    CLIMATE_VARIABLE: 'Previous-month deeper soil moisture',
    CORRELATION: kondoaDeepCorrelation.get('correlation'),
    P_VALUE: kondoaDeepCorrelation.get('p-value')
  }),

  ee.Feature(null, {
    DISTRICT: 'Bahi',
    CLIMATE_VARIABLE: 'Previous-month rainfall',
    CORRELATION: bahiRainCorrelation.get('correlation'),
    P_VALUE: bahiRainCorrelation.get('p-value')
  }),

  ee.Feature(null, {
    DISTRICT: 'Bahi',
    CLIMATE_VARIABLE: 'Previous-month surface soil moisture',
    CORRELATION: bahiSurfaceCorrelation.get('correlation'),
    P_VALUE: bahiSurfaceCorrelation.get('p-value')
  }),

  ee.Feature(null, {
    DISTRICT: 'Bahi',
    CLIMATE_VARIABLE: 'Previous-month deeper soil moisture',
    CORRELATION: bahiDeepCorrelation.get('correlation'),
    P_VALUE: bahiDeepCorrelation.get('p-value')
  })

]);

print('STEP 11: LAGGED CORRELATION SUMMARY');
print(summary);


// ================================================================
// STEP 7: LAGGED RAINFALL AND NDVI CHART
// ================================================================

var rainfallChart = ui.Chart.feature.byFeature(
  laggedData,
  'CURRENT_MONTH',
  ['KONDOA_RAINFALL', 'BAHI_RAINFALL']
)
  .setChartType('ColumnChart')
  .setOptions({

    title: 'Previous-Month Rainfall and Current-Month NDVI Analysis',

    hAxis: {
      title: 'Current NDVI Month'
    },

    vAxis: {
      title: 'Previous-Month Rainfall (mm)'
    },

    series: {
      0: { color: 'blue' },
      1: { color: 'orange' }
    },

    legend: { position: 'bottom' }

  });

print(rainfallChart);


// ================================================================
// STEP 8: EXPORT LAGGED MONTHLY DATA
// ================================================================

Export.table.toDrive({

  collection: laggedData,

  description: 'AGE418_2025_Lagged_Climate_NDVI_Data',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Lagged_Climate_NDVI_Data',

  fileFormat: 'CSV'

});


// ================================================================
// STEP 9: EXPORT LAGGED CORRELATION SUMMARY
// ================================================================

Export.table.toDrive({

  collection: summary,

  description: 'AGE418_2025_Lagged_Correlation_Summary',

  folder: 'AGE418_1.1_study_area',

  fileNamePrefix: 'AGE418_2025_Lagged_Correlation_Summary',

  fileFormat: 'CSV'

});


print('STEP 11 COMPLETED');
print('Six lagged correlations calculated.');
print('Two CSV export tasks created.');

