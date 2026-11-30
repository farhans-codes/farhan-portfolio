# bangladesh_holidays (published Dart package)

Bangladesh holidays and working-day calculations for Dart and Flutter. v0.1.0 on pub.dev, MIT licence, 160/160 pub points (checked 19 November 2026). Pure Dart, offline, no runtime dependencies, Bangla and English.
- pub.dev: https://pub.dev/packages/bangladesh_holidays
- Source: https://github.com/farhans-codes/bangladesh_holidays

## Problem
A holiday list alone cannot explain a delivery date or leave calculation. Offices also need their own weekends, selected optional holidays and regional rules.

## His contribution
He built the Dart API, a source-linked 2026–2027 holiday catalog from government sources, configurable office calendars and day-by-day explanations, then published it on pub.dev with documentation and a Flutter usage demo.

## Design decisions
Bundles validated data, no network calls. Preserves overlapping holidays, marks lunar dates as estimated, reports unsupported years explicitly. Coverage is 2026–2027; updates ship in new package versions.

## Example
With a Dhaka calendar, businessDaysBetween(12 April 2027, 19 April 2027) returns 4 working days (12, 13, 15, 18 April), skipping Bangla New Year on 14 April and the Friday–Saturday weekend; the end date is excluded.
