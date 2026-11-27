cmake_minimum_required(VERSION 3.22.1)
project(RiveDebugUtils LANGUAGES C CXX)

set(PACKAGE_NAME RiveDebugUtils)

add_library(${PACKAGE_NAME} SHARED src/main/cpp/cpp-adapter.cpp)
target_compile_features(${PACKAGE_NAME} PUBLIC cxx_std_20)

# Add Nitrogen specs
include(${CMAKE_CURRENT_SOURCE_DIR}/../nitrogen/generated/android/RiveDebugUtils+autolinking.cmake)

target_include_directories(${PACKAGE_NAME} PRIVATE "src/main/cpp")

find_library(LOG_LIB log)

target_link_libraries(
        ${PACKAGE_NAME}
        ${LOG_LIB}
        android
)
