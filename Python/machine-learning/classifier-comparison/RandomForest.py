from sklearn.ensemble import RandomForestClassifier

from evaluate import run

if __name__ == "__main__":
    run(RandomForestClassifier(criterion="entropy", random_state=0))
