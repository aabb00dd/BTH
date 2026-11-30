from sklearn.tree import DecisionTreeClassifier

from evaluate import run

if __name__ == "__main__":
    run(DecisionTreeClassifier(criterion="entropy", random_state=0))
