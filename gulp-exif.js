/*jslint node: true */

"use strict";

var ExifImage = require('exif').ExifImage;
var through = require('through2');

module.exports = function () {
	return through.obj(function (file, encoding, callback) {
        if (!file || !file.contents) {
            callback(new Error('File or file contents is empty'), file);
            return;
        }
		try {
			new ExifImage({image: file.contents}, function (error, exifData) {
				file.exif = exifData;

				callback(error, file);
			});
		} catch (error) {
			callback(error, file);
		}
	});
};
