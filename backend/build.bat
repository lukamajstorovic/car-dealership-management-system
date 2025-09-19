@echo off
set JAVA_HOME=C:\Program Files\JetBrains\IntelliJ IDEA 2023.2.2\jbr
set PATH=%JAVA_HOME%\bin;%PATH%
echo Using Java version:
java -version
echo.
echo Using Maven version:
mvn -version
echo.
echo Building project...
mvn clean install