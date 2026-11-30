"""Compare grayscale images using two intensity statistics."""

import argparse
from pathlib import Path

import cv2
import matplotlib.pyplot as plt
import numpy as np


def image_features(directory):
    measurements = []
    for path in sorted(directory.iterdir()):
        if not path.is_file() or path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".pgm"}:
            continue
        image = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
        if image is None:
            raise ValueError(f"Unable to read image: {path.name}")
        measurements.append((image.mean(), image.std()))
    if not measurements:
        raise ValueError(f"No supported images found in {directory}.")
    return np.asarray(measurements)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    root = Path(__file__).resolve().parent
    parser.add_argument("--reference", type=Path, default=root / "People")
    parser.add_argument("--test", type=Path, default=root / "Test")
    parser.add_argument("--plot", type=Path, help="Save the plot instead of opening a window")
    args = parser.parse_args()
    try:
        groups = [folder for folder in sorted(args.reference.iterdir()) if folder.is_dir()]
        if not groups:
            raise ValueError("Provide at least one group of reference images.")
        features = [image_features(folder) for folder in groups]
        test_features = image_features(args.test)
    except (OSError, ValueError) as error:
        parser.error(str(error))

    centers = np.stack([values.mean(axis=0) for values in features])
    distances = np.linalg.norm(test_features[:, None, :] - centers[None, :, :], axis=2)
    print("Image\t" + "\t".join(folder.name for folder in groups))
    for index, row in enumerate(distances, 1):
        print(f"{index}\t" + "\t".join(f"{distance:.4f}" for distance in row))

    _, axes = plt.subplots(figsize=(10, 6), layout="constrained")
    for folder, values, center in zip(groups, features, centers):
        artist = axes.scatter(*values.T, label=folder.name)
        axes.scatter(*center, color=artist.get_facecolor(), marker="x")
    axes.set(xlabel="Mean grayscale intensity", ylabel="Standard deviation")
    axes.legend()
    axes.grid()
    if args.plot:
        plt.savefig(args.plot)
    else:
        plt.show()


if __name__ == "__main__":
    main()
