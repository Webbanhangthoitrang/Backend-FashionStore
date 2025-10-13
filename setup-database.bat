@echo off
echo Running database migrations...

echo.
echo Step 1: Running existing migrations...
npx sequelize-cli db:migrate

echo.
echo Step 2: Running new migrations...
npx sequelize-cli db:migrate

echo.
echo Step 3: Seeding database with sample data...
mysql -u root -p%DB_PASSWORD% -h %DB_HOST% -P %DB_PORT% %DB_NAME% < database/seeds.sql

echo.
echo Database setup completed!
pause