/*jslint node: true */

"use strict";

var ExifImage = require('exif').ExifImage;
var through = require('through2');

module.exports = function () {
	return through.obj(function (file, encoding, callback) {
		try {
			if (file && file.contents) {
				new ExifImage({image: file.contents}, function (error, exifData) {
					if (error) {
						callback(error, file);
					} else {
						file.exif = exifData;
						callback(null, file);
					}
				});
			} else {
				callback(null, file);
			}
		} catch (error) {
			callback(error, file);
		}
	});
};
