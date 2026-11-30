from sklearn.neighbors import KNeighborsClassifier

from evaluate import run

if __name__ == "__main__":
    run(KNeighborsClassifier(n_neighbors=3))
