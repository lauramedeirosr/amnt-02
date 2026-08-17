#!/usr/bin/env python3
"""Detect faces in images and write normalized focal points to a JSON file.

Usage:
  pip install opencv-python numpy
  python tools/face_crop.py --dir img/fotos --out img/fotos/face_points.json

This script scans images in the input directory, detects the largest face in each
image using a Haar cascade, and writes a mapping { "filename.ext": [x, y] }
where x and y are normalized coordinates (0..1) for the face center. A small
frontend script can then consume these points and set `object-position` for
better face-aware cropping in the browser.
"""
import argparse
import json
import os
import cv2


def detect_face_center(img_path, cascade):
    img = cv2.imdecode(np_from_file(img_path), cv2.IMREAD_COLOR)
    if img is None:
        return None
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    if len(faces) == 0:
        return None
    # pick largest face
    faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
    x, y, fw, fh = faces[0]
    cx = (x + fw / 2) / w
    cy = (y + fh / 2) / h
    return [round(float(cx), 4), round(float(cy), 4)]


def np_from_file(path):
    with open(path, 'rb') as f:
        data = f.read()
    import numpy as np
    return np.frombuffer(data, dtype='uint8')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--dir', default='img/fotos', help='Directory with photos')
    parser.add_argument('--out', default='img/fotos/face_points.json', help='Output JSON file')
    args = parser.parse_args()

    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    cascade = cv2.CascadeClassifier(cascade_path)
    mapping = {}

    for root, _, files in os.walk(args.dir):
        for fn in files:
            if not fn.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                continue
            path = os.path.join(root, fn)
            try:
                center = detect_face_center(path, cascade)
            except Exception as e:
                print('error', fn, e)
                center = None
            key = os.path.relpath(path, args.dir).replace('\\', '/')
            mapping[key] = center

    # optionally generate cropped face-centered images
    if args.crop:
        out_dir = os.path.join(args.dir, args.crop_dir)
        os.makedirs(out_dir, exist_ok=True)
        for rel, center in mapping.items():
            src_path = os.path.join(args.dir, rel)
            if center is None:
                continue
            try:
                import numpy as np
                img_arr = np_from_file(src_path)
                img = cv2.imdecode(img_arr, cv2.IMREAD_COLOR)
                h, w = img.shape[:2]
                cx = int(center[0] * w)
                cy = int(center[1] * h)
                side = min(w, h)
                left = max(0, min(w - side, cx - side // 2))
                top = max(0, min(h - side, cy - side // 2))
                crop = img[top:top + side, left:left + side]
                out_name = os.path.splitext(os.path.basename(rel))[0] + '-face.webp'
                out_path = os.path.join(out_dir, out_name)
                # write as webp
                cv2.imwrite(out_path, crop)
                print('Wrote crop', out_path)
            except Exception as e:
                print('crop error', rel, e)

    # write mapping relative to the images folder base name
    with open(args.out, 'w', encoding='utf-8') as f:
        json.dump(mapping, f, indent=2, ensure_ascii=False)
    print('Wrote', args.out)


if __name__ == '__main__':
    main()
