# Spark Advanced Functions for Data Processing QA

## Learning objectives

- Use Spark optimizations such as broadcast joins and cache/persist correctly.
- Apply SQL expressions and UDFs for custom data classification logic.
- Handle null values with `isNull`, `isNotNull`, `fillna`, and `dropna`.
- Tune partitioning behavior (`repartition`, `coalesce`, and shuffle partitions).
- Explore Spark catalog APIs for table and metadata introspection.

## Practical notebook

This unit uses the practical notebook located at:

- `curriculum/09-database-testing/notebooks/3.+Fundamentos+de+Spark_Funciones+avanzadas.ipynb`

The notebook content is in Spanish and is preserved as the original source material. The academy uses this notebook as a hands-on companion resource for this unit.

## Recommended flow

1. Open and run the notebook section by section.
2. Validate query plans and partition behavior while changing configuration values.
3. Compare DataFrame API and SQL-expression approaches for the same transformation.
4. Capture performance notes for cache/persist and partitioning decisions.

## Key takeaway

For QA in data platforms, correctness and performance checks are tightly coupled. Spark-level decisions (broadcast thresholds, persistence strategy, and partitioning) directly affect test reliability and execution time.
