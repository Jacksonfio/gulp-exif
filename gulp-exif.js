/*jslint node: true */

"use strict";

var ExifImage = require('exif').ExifImage;
var through = require('through2');

module.exports = function () {
	return through.obj(function (file, encoding, callback) {
		try {
			if (file && file.contents) {
				new ExifImage({image: file.contents}, function (error, exifData) {
					file.exif = exifData;

					callback(error, file);
				});
			} else {
				callback(null, file);
			}
		} catch (error) {
			callback(error, file);
		}
	});
};
