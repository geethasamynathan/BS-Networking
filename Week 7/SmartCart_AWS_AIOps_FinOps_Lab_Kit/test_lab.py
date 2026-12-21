import contextlib,io,json,unittest
from unittest.mock import patch
import lambda_function
class LabTests(unittest.TestCase):
    def test_normal(self):
        b=io.StringIO()
        with contextlib.redirect_stdout(b):
            self.assertTrue(lambda_function.handler({"mode":"normal"},None)["ok"])
        lines=[json.loads(x) for x in b.getvalue().splitlines()]
        self.assertEqual(len(lines),80)
        self.assertTrue(all(x["status"]==200 for x in lines))
    def test_failures(self):
        for mode,status in [("payment",504),("database",503)]:
            b=io.StringIO()
            with contextlib.redirect_stdout(b),self.assertRaises(RuntimeError):
                lambda_function.handler({"mode":mode},None)
            logs=[json.loads(x) for x in b.getvalue().splitlines()]
            self.assertEqual(sum(x["status"]==status for x in logs),10)
    def test_slow(self):
        b=io.StringIO()
        with contextlib.redirect_stdout(b),patch("lambda_function.time.sleep") as sleep:
            self.assertTrue(lambda_function.handler({"mode":"slow"},None)["ok"])
        sleep.assert_called_once_with(2)
    def test_bad_mode(self):
        with self.assertRaises(ValueError):
            lambda_function.handler({"mode":"bad"},None)
if __name__=="__main__":unittest.main()
