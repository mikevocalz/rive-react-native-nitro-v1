cmake_minimum_required(VERSION 3.22.1)
project(rive LANGUAGES C CXX)

set(PACKAGE_NAME rive)

# Define C++ library and add all sources
add_library(${PACKAGE_NAME} SHARED src/main/cpp/cpp-adapter.cpp)
target_compile_features(${PACKAGE_NAME} PUBLIC cxx_std_20)

# Add Nitrogen specs (sources, include paths, fbjni/NitroModules/ReactAndroid links)
include(${CMAKE_CURRENT_SOURCE_DIR}/../nitrogen/generated/android/rive+autolinking.cmake)

# Set up local includes
target_include_directories(${PACKAGE_NAME} PRIVATE "src/main/cpp")

find_library(LOG_LIB log)

# Link all libraries together
target_link_libraries(
        ${PACKAGE_NAME}
        ${LOG_LIB}
        android # <-- Android core
)
