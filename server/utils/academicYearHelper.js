const getCurrentAcademicYear = async (db, targetDate = new Date()) => {
  const d = new Date(targetDate);
  const month = d.getMonth() + 1; // 1 to 12
  const year = d.getFullYear();

  // June 1 to May 31 cycle
  const startYear = month >= 6 ? year : year - 1;
  const endYear = startYear + 1;

  const academicYearStr = `${startYear}-${endYear}`;
  const startDate = `${startYear}-06-01`;
  const endDate = `${endYear}-05-31`;

  // Check if current academic year exists in DB
  const [rows] = await db.query(
    `SELECT year_id, academic_year, start_date, end_date
     FROM academic_years
     WHERE academic_year = ?`,
    [academicYearStr]
  );

  if (rows.length > 0) {
    return rows[0];
  }

  // Automatically insert if missing
  const [result] = await db.query(
    `INSERT INTO academic_years (academic_year, start_date, end_date)
     VALUES (?, ?, ?)`,
    [academicYearStr, startDate, endDate]
  );

  return {
    year_id: result.insertId,
    academic_year: academicYearStr,
    start_date: startDate,
    end_date: endDate,
  };
};

module.exports = {
  getCurrentAcademicYear,
};
