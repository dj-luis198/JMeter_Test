/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.25722757598221, "KoPercent": 2.742772424017791};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8034134007585335, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1a345dc9-4d22-47e5-adb1-9e16e10ee72d"], "isController": false}, {"data": [0.49122807017543857, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7d340d40-e865-4eb6-af37-98a1c62da933"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fa891256-a33e-4e6f-b0c7-496b8b5e3edb"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5588235294117647, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e1ef4e9b-5c0f-4e79-b9a9-573f92aebafe"], "isController": false}, {"data": [0.7647058823529411, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=365f6913-7678-4826-b34f-fd7f000f433b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ea4dc7a8-5ae2-44d5-a568-cef3acf593df"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f6f00d2b-2391-413a-bc11-868f89a61549"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ea4dc7a8-5ae2-44d5-a568-cef3acf593df"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=aa750b83-c02c-4cfc-9fce-c0d8c2edde31"], "isController": false}, {"data": [0.041666666666666664, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=faffd63d-1a2e-4db8-af94-efb73f298cf0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/57084215-120f-471a-9aef-43bb46bf10fd"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f334bda5-240a-4f62-9579-0265ae737b46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d8eb765f-0bf5-4edc-a1e9-33e4e0f2471e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ea4f2095-8f74-4bc4-95b2-31fb10513335"], "isController": false}, {"data": [0.3076923076923077, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f6f00d2b-2391-413a-bc11-868f89a61549"], "isController": false}, {"data": [0.9210526315789473, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3076923076923077, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/691c9008-0432-43ff-ac42-bdb9d0978c53"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b6269f73-39b8-44f9-bb09-a1bece8fb490"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.65625, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/98f237a1-7913-4d13-8919-c0f15b3d5783"], "isController": false}, {"data": [0.3474576271186441, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8245614035087719, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9e4427dd-cbe5-4261-9e85-4b608dfba8fb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7d340d40-e865-4eb6-af37-98a1c62da933"], "isController": false}, {"data": [0.9057142857142857, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/365f6913-7678-4826-b34f-fd7f000f433b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/faffd63d-1a2e-4db8-af94-efb73f298cf0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/f334bda5-240a-4f62-9579-0265ae737b46"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9e4427dd-cbe5-4261-9e85-4b608dfba8fb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=57084215-120f-471a-9aef-43bb46bf10fd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=691c9008-0432-43ff-ac42-bdb9d0978c53"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=98f237a1-7913-4d13-8919-c0f15b3d5783"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b6269f73-39b8-44f9-bb09-a1bece8fb490"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/aa750b83-c02c-4cfc-9fce-c0d8c2edde31"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9210526315789473, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1a345dc9-4d22-47e5-adb1-9e16e10ee72d"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1349, 37, 2.742772424017791, 275.5092661230546, 77, 2284, 93.0, 692.0, 815.0, 1400.0, 5.292769817479873, 754.4239688184156, 3.8590916514304996], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1a345dc9-4d22-47e5-adb1-9e16e10ee72d", 1, 0, 0.0, 511.0, 511, 511, 511.0, 511.0, 511.0, 511.0, 1.9569471624266144, 0.35355002446183953, 1.349223336594912], "isController": false}, {"data": ["see books", 57, 0, 0.0, 1186.842105263158, 942, 1520, 1177.0, 1425.2, 1474.6, 1520.0, 0.2528030087993188, 304.20722279263055, 1.2430304192427442], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7d340d40-e865-4eb6-af37-98a1c62da933", 1, 0, 0.0, 203.0, 203, 203, 203.0, 203.0, 203.0, 203.0, 4.926108374384237, 0.889970751231527, 3.3963208128078817], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fa891256-a33e-4e6f-b0c7-496b8b5e3edb", 1, 0, 0.0, 348.0, 348, 348, 348.0, 348.0, 348.0, 348.0, 2.8735632183908044, 0.9176320043103449, 1.7145968031609196], "isController": false}, {"data": ["deleteBook", 17, 4, 23.529411764705884, 516.4705882352943, 81, 1772, 449.0, 1100.7999999999995, 1772.0, 1772.0, 0.08894795498187032, 0.018460992724580506, 0.05945533112184301], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 4, 23.529411764705884, 516.4705882352943, 81, 1772, 449.0, 1100.7999999999995, 1772.0, 1772.0, 0.0896378630333453, 0.018604181935861473, 0.05991648519393416], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 100.11764705882354, 78, 243, 81.0, 241.4, 243.0, 243.0, 0.08827821137958074, 0.023621318279301876, 0.050346167427417134], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 91.23529411764706, 79, 241, 82.0, 116.19999999999989, 241.0, 241.0, 0.08827546097964992, 0.06560315020069686, 0.044310143499550834], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 118.70588235294116, 79, 244, 81.0, 244.0, 244.0, 244.0, 0.0882768361581921, 0.023793365995762712, 0.051983332229872885], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 99.58823529411765, 78, 243, 81.0, 239.8, 243.0, 243.0, 0.08827637776058408, 0.023793242443282427, 0.051896854894405875], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e1ef4e9b-5c0f-4e79-b9a9-573f92aebafe", 1, 0, 0.0, 197.0, 197, 197, 197.0, 197.0, 197.0, 197.0, 5.076142131979695, 1.6209946065989846, 3.0288309010152283], "isController": false}, {"data": ["goToProfile", 17, 4, 23.529411764705884, 202.35294117647058, 80, 319, 198.0, 291.79999999999995, 319.0, 319.0, 0.08827866979623206, 0.13247378740159524, 0.05705049604823131], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=365f6913-7678-4826-b34f-fd7f000f433b", 1, 0, 0.0, 637.0, 637, 637, 637.0, 637.0, 637.0, 637.0, 1.5698587127158556, 0.28361705259026687, 1.082343995290424], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 90.47368421052633, 80, 240, 82.0, 86.0, 240.0, 240.0, 0.11056990054528419, 0.08217157647945438, 0.05550090710964461], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 107.57894736842105, 78, 246, 82.0, 241.0, 246.0, 246.0, 0.11057183095312918, 0.038327324627256534, 0.06257174438702469], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 510.85714285714283, 392, 567, 556.0, 567.0, 567.0, 567.0, 0.04713043009883924, 13.857911326620613, 0.02687907341574426], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 633.5714285714287, 539, 722, 644.0, 722.0, 722.0, 722.0, 0.047054711184904854, 42.33991183753689, 0.026789938106249536], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 174.28571428571428, 80, 250, 237.0, 250.0, 250.0, 250.0, 0.047202891514268756, 0.0835269916248584, 0.02613675731307655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 81.875, 80, 83, 82.0, 83.0, 83.0, 83.0, 0.08031725314994227, 0.05968889613975202, 0.04031549621002962], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ea4dc7a8-5ae2-44d5-a568-cef3acf593df", 3, 0, 0.0, 399.6666666666667, 175, 592, 432.0, 592.0, 592.0, 592.0, 0.03644757623618029, 0.030384844642206293, 0.023372957417081765], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 110.9375, 79, 244, 80.5, 243.3, 244.0, 244.0, 0.08031846270462382, 0.029031124031786034, 0.045385029768030244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 130.68749999999997, 78, 720, 81.0, 383.30000000000035, 720.0, 720.0, 0.08031846270462382, 4.537213685073818, 0.04678707324541809], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 110.1875, 79, 396, 80.5, 287.5000000000001, 396.0, 396.0, 0.08031805951568209, 1.4963062320539335, 0.04686527398498053], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f6f00d2b-2391-413a-bc11-868f89a61549", 1, 0, 0.0, 520.0, 520, 520, 520.0, 520.0, 520.0, 520.0, 1.9230769230769231, 0.3474308894230769, 1.3258713942307692], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 127.0, 78, 243, 83.0, 243.0, 243.0, 243.0, 0.047256426874054874, 0.035119278174956796, 0.026535591262286672], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 413.22222222222223, 80, 771, 558.0, 739.5, 771.0, 771.0, 0.09589566551591867, 47.948758833722245, 0.0517978106486809], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 128.26315789473685, 78, 552, 81.0, 328.0, 552.0, 552.0, 0.11046896984778538, 5.259795808647395, 0.06444401766922102], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 346.7222222222222, 80, 570, 470.0, 570.0, 570.0, 570.0, 0.09589668730221308, 15.676382144303204, 0.051892011672757886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 149.47368421052627, 78, 547, 82.0, 249.0, 547.0, 547.0, 0.11046768529500686, 1.737742538343915, 0.06455114690167213], "isController": false}, {"data": ["deleteBooks", 17, 4, 23.529411764705884, 465.9411764705883, 82, 1861, 427.0, 945.7999999999992, 1861.0, 1861.0, 0.08981118519066386, 0.018640154646936382, 0.060414118714537786], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 224.4375, 163, 801, 164.5, 468.50000000000034, 801.0, 801.0, 0.08028460893868765, 6.119667855359751, 0.17927811905705726], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ea4dc7a8-5ae2-44d5-a568-cef3acf593df", 1, 0, 0.0, 421.0, 421, 421, 421.0, 421.0, 421.0, 421.0, 2.375296912114014, 0.42913078978622327, 1.6376558788598576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 511.0833333333334, 131, 1528, 477.0, 933.5, 1439.75, 1528.0, 0.1026962032357862, 0.06308194515166946, 0.04643392783024317], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 94.72222222222223, 79, 242, 82.0, 161.90000000000012, 242.0, 242.0, 0.09589413287730346, 0.07126507335901165, 0.048134359666927716], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 125.66666666666666, 78, 243, 82.5, 242.1, 243.0, 243.0, 0.09589719820352582, 0.1056783794439028, 0.050217000708573746], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=aa750b83-c02c-4cfc-9fce-c0d8c2edde31", 1, 0, 0.0, 717.0, 717, 717, 717.0, 717.0, 717.0, 717.0, 1.3947001394700138, 0.2519721931659693, 0.9615803695955369], "isController": false}, {"data": ["login", 24, 0, 0.0, 2138.7916666666674, 1413, 3204, 2143.0, 2820.0, 3164.5, 3204.0, 0.10163376273598089, 35.60157179657791, 0.2024983246309424], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 84.57894736842107, 80, 91, 85.0, 87.0, 91.0, 91.0, 0.10724163233053001, 0.08681964179883728, 0.038121048992493085], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=faffd63d-1a2e-4db8-af94-efb73f298cf0", 1, 0, 0.0, 1861.0, 1861, 1861, 1861.0, 1861.0, 1861.0, 1861.0, 0.5373455131649651, 0.09707902337452982, 0.3704745432563138], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/57084215-120f-471a-9aef-43bb46bf10fd", 3, 0, 0.0, 521.3333333333334, 182, 983, 399.0, 983.0, 983.0, 983.0, 0.05374995520837066, 0.03455604216683986, 0.03446855851578457], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 518.0, 164, 925, 642.0, 826.9000000000002, 925.0, 925.0, 0.09585174929442462, 63.77269822674264, 0.20194807031790832], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f334bda5-240a-4f62-9579-0265ae737b46", 1, 0, 0.0, 298.0, 298, 298, 298.0, 298.0, 298.0, 298.0, 3.3557046979865772, 0.6062552432885906, 2.3136010906040267], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 230.2941176470588, 161, 484, 169.0, 358.39999999999986, 484.0, 484.0, 0.08823743135646885, 0.1367507847292149, 0.19844805118549583], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 14, 7, 50.0, 434.92857142857133, 80, 961, 440.5, 953.0, 961.0, 961.0, 0.09347541596560105, 55.92705339198916, 0.13624224446158162], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d8eb765f-0bf5-4edc-a1e9-33e4e0f2471e", 1, 0, 0.0, 194.0, 194, 194, 194.0, 194.0, 194.0, 194.0, 5.154639175257732, 1.6460615335051545, 3.0756684922680413], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ea4f2095-8f74-4bc4-95b2-31fb10513335", 1, 0, 0.0, 198.0, 198, 198, 198.0, 198.0, 198.0, 198.0, 5.050505050505051, 1.6128077651515151, 3.013533775252525], "isController": false}, {"data": ["register", 26, 8, 30.76923076923077, 803.5769230769231, 148, 1964, 692.5, 1774.2, 1935.3, 1964.0, 0.10443822278279662, 0.03273108965218055, 0.04711958879458207], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 83.5, 80, 87, 83.0, 85.6, 87.0, 87.0, 0.09909268262471743, 0.07693230731118199, 0.03522435202675502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 262.84210526315786, 160, 638, 171.0, 569.0, 638.0, 638.0, 0.11041376104137611, 7.1143894736459785, 0.2468362734629242], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6f00d2b-2391-413a-bc11-868f89a61549", 3, 0, 0.0, 313.3333333333333, 210, 451, 279.0, 451.0, 451.0, 451.0, 0.03956374378519525, 0.03298266531050945, 0.025371281008084192], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 19, 0, 0.0, 334.2105263157895, 162, 960, 205.0, 797.0, 960.0, 960.0, 0.08619203585588692, 16.3939059678912, 0.19036584975140403], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 3, 0, 0.0, 80.33333333333333, 80, 81, 80.0, 81.0, 81.0, 81.0, 0.03509223408859619, 0.02607928724748213, 0.017614656564002386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 3, 0, 0.0, 79.0, 77, 81, 79.0, 81.0, 81.0, 81.0, 0.0350930550843988, 0.009390133880005147, 0.02001400797782119], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 3, 0, 0.0, 79.66666666666667, 79, 80, 80.0, 80.0, 80.0, 80.0, 0.03509264458169568, 0.009458564359910163, 0.020630636756035936], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 3, 0, 0.0, 80.66666666666667, 80, 81, 81.0, 81.0, 81.0, 81.0, 0.03509223408859619, 0.009458453719191942, 0.020664665190843267], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, 100.0, 88.0, 82, 94, 88.0, 94.0, 94.0, 94.0, 0.06013319502698477, 0.01773459462709902, 0.0371721801289857], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 778.7192982456141, 620, 1183, 662.0, 1047.0, 1122.1, 1183.0, 0.25153347160319495, 300.92147922090817, 0.4966803511539649], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 26, 8, 30.76923076923077, 803.5769230769231, 148, 1964, 692.5, 1774.2, 1935.3, 1964.0, 0.10397296702857257, 0.03258527782776478, 0.046909678483594265], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 121.25, 79, 239, 81.0, 239.0, 239.0, 239.0, 0.04011432582861155, 0.010812064383492954, 0.023622010229153084], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/691c9008-0432-43ff-ac42-bdb9d0978c53", 3, 0, 0.0, 262.6666666666667, 173, 419, 196.0, 419.0, 419.0, 419.0, 0.028301352804664063, 0.02838426692420898, 0.018148979500386787], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 161.375, 80, 243, 162.5, 243.0, 243.0, 243.0, 0.04011392354286173, 0.010811955954911951, 0.023582599582815198], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 174.625, 80, 785, 82.5, 404.2000000000004, 785.0, 785.0, 0.0970791316271676, 5.4840288237801404, 0.05655049024961472], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b6269f73-39b8-44f9-bb09-a1bece8fb490", 3, 0, 0.0, 331.3333333333333, 274, 401, 319.0, 401.0, 401.0, 401.0, 0.03333814884372187, 0.03343581920166246, 0.021378956126996123], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 131.0, 78, 400, 81.5, 290.10000000000014, 400.0, 400.0, 0.0970785426083791, 1.8085500219943573, 0.05664495039893214], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 141.75, 80, 243, 87.0, 243.0, 243.0, 243.0, 0.04014613192018949, 0.010742226705206954, 0.02289584086073307], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 107.125, 78, 246, 81.0, 242.5, 246.0, 246.0, 0.09717051603617173, 0.07221363545266278, 0.048775044182219014], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 122.125, 80, 241, 83.0, 241.0, 241.0, 241.0, 0.04014532608041109, 0.029834563620305503, 0.020151071880206345], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 101.12499999999999, 78, 242, 81.5, 241.3, 242.0, 242.0, 0.09717287662081321, 0.0351231552336704, 0.05490884349093559], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 111.0, 80, 301, 83.0, 301.0, 301.0, 301.0, 0.0410361631187484, 0.032299948704796105, 0.014587073608617595], "isController": false}, {"data": ["deleteAccount", 16, 3, 18.75, 493.1875, 80, 1570, 417.5, 1290.7000000000003, 1570.0, 1570.0, 0.0907873533216823, 0.01788151789361992, 0.0617790650746726], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1180.9583333333335, 777, 2284, 1100.0, 1929.5, 2246.25, 2284.0, 0.10448183539757515, 0.05407751246163557, 0.04805756296118935], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 304.125, 166, 485, 316.5, 485.0, 485.0, 485.0, 0.04009703482427474, 0.06214257252551174, 0.0901791710940476], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/98f237a1-7913-4d13-8919-c0f15b3d5783", 3, 0, 0.0, 356.0, 260, 480, 328.0, 480.0, 480.0, 480.0, 0.022337383845604002, 0.026402031491988324, 0.014324429093697879], "isController": false}, {"data": ["addBook", 59, 14, 23.728813559322035, 835.6610169491527, 413, 2138, 692.0, 1357.0, 2081.0, 2138.0, 0.285646505187631, 93.83083924698255, 1.0359271967547652], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 151.59649122807016, 79, 333, 83.0, 329.2, 331.1, 333.0, 0.2521499097568744, 0.18738875129392715, 0.12188887239223908], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 469.35087719298247, 388, 660, 405.0, 618.0, 647.1, 660.0, 0.2521164512619092, 74.1306077250471, 0.12679684804676097], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9e4427dd-cbe5-4261-9e85-4b608dfba8fb", 3, 0, 0.0, 278.0, 198, 408, 228.0, 408.0, 408.0, 408.0, 0.04631344942571323, 0.028810221957206374, 0.029699705523650737], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 136.2982456140351, 78, 404, 84.0, 243.2, 262.5999999999998, 404.0, 0.2524659724590629, 0.4467464278279511, 0.12278130301231768], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 622.2982456140352, 539, 815, 561.0, 731.2, 797.3, 815.0, 0.2519426101254409, 226.6984034587411, 0.1264633804731217], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 19, 0, 0.0, 83.84210526315789, 81, 93, 83.0, 87.0, 93.0, 93.0, 0.09073500126551448, 0.0677854257501158, 0.03225345748110085], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7d340d40-e865-4eb6-af37-98a1c62da933", 3, 0, 0.0, 327.3333333333333, 244, 409, 329.0, 409.0, 409.0, 409.0, 0.07882498226437899, 0.03566625174071836, 0.05054857261094617], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 14, 8.0, 148.83428571428564, 79, 1134, 85.0, 243.8, 328.1999999999996, 1058.760000000001, 0.7456994447734991, 1.6655230389169888, 0.3564792892632063], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 3, 0, 0.0, 83.66666666666667, 83, 84, 84.0, 84.0, 84.0, 84.0, 0.0343504894944753, 0.026601502118280187, 0.012210525562489267], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/365f6913-7678-4826-b34f-fd7f000f433b", 3, 0, 0.0, 304.3333333333333, 228, 416, 269.0, 416.0, 416.0, 416.0, 0.028066236317709794, 0.028148461619421836, 0.01799820493030218], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 101.3529411764706, 81, 242, 83.0, 239.6, 242.0, 242.0, 0.08483414923823925, 0.06884490040720392, 0.030155888987030356], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/faffd63d-1a2e-4db8-af94-efb73f298cf0", 3, 0, 0.0, 375.6666666666667, 181, 501, 445.0, 501.0, 501.0, 501.0, 0.0353544281421248, 0.029473532054681513, 0.022671947734370396], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f334bda5-240a-4f62-9579-0265ae737b46", 3, 0, 0.0, 693.0, 214, 1570, 295.0, 1570.0, 1570.0, 1570.0, 0.07888301648655044, 0.03492216875706661, 0.05058578856722148], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9e4427dd-cbe5-4261-9e85-4b608dfba8fb", 1, 0, 0.0, 589.0, 589, 589, 589.0, 589.0, 589.0, 589.0, 1.697792869269949, 0.30673015704584045, 1.1705485993208828], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 3, 0, 0.0, 162.0, 162, 162, 162.0, 162.0, 162.0, 162.0, 0.03505901601028398, 0.054334627351875664, 0.07884854870281642], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 293.375, 161, 867, 214.0, 600.3000000000003, 867.0, 867.0, 0.09702909053420579, 7.396010446167048, 0.21666908607693194], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=57084215-120f-471a-9aef-43bb46bf10fd", 1, 0, 0.0, 489.0, 489, 489, 489.0, 489.0, 489.0, 489.0, 2.044989775051125, 0.36945616053169733, 1.409924591002045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=691c9008-0432-43ff-ac42-bdb9d0978c53", 1, 0, 0.0, 477.0, 477, 477, 477.0, 477.0, 477.0, 477.0, 2.0964360587002098, 0.3787506551362684, 1.445394392033543], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=98f237a1-7913-4d13-8919-c0f15b3d5783", 1, 0, 0.0, 419.0, 419, 419, 419.0, 419.0, 419.0, 419.0, 2.3866348448687353, 0.431179146778043, 1.6454728520286397], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b6269f73-39b8-44f9-bb09-a1bece8fb490", 1, 0, 0.0, 427.0, 427, 427, 427.0, 427.0, 427.0, 427.0, 2.34192037470726, 0.42310084894613587, 1.6146443208430914], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 97.25, 82, 246, 84.5, 163.4000000000001, 246.0, 246.0, 0.08310047886650947, 0.06889873687272123, 0.029539623347079536], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 98.88888888888889, 82, 236, 84.0, 174.8000000000001, 236.0, 236.0, 0.09150154027592798, 0.07103879347594018, 0.03252593814495878], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aa750b83-c02c-4cfc-9fce-c0d8c2edde31", 3, 0, 0.0, 274.6666666666667, 192, 429, 203.0, 429.0, 429.0, 429.0, 0.03520713531275672, 0.02882354990611431, 0.022577492371787352], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 19, 0, 0.0, 99.0, 80, 247, 82.0, 240.0, 247.0, 247.0, 0.08622411007642179, 0.0640786599298408, 0.04328046150320391], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 19, 0, 0.0, 117.10526315789473, 80, 247, 82.0, 247.0, 247.0, 247.0, 0.08622528397616552, 0.043520368454252945, 0.048031950438614406], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 19, 0, 0.0, 208.78947368421052, 79, 719, 82.0, 714.0, 719.0, 719.0, 0.08622528397616552, 12.269938568739704, 0.049521038402018575], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 19, 0, 0.0, 183.31578947368425, 79, 564, 82.0, 551.0, 564.0, 564.0, 0.08622567528318327, 4.022709616318436, 0.04960546789908873], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1a345dc9-4d22-47e5-adb1-9e16e10ee72d", 3, 0, 0.0, 571.6666666666667, 259, 1171, 285.0, 1171.0, 1171.0, 1171.0, 0.04169794012175799, 0.026807757728018237, 0.026739889986934648], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 21.62162162162162, 0.5930318754633062], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 4, 10.81081081081081, 0.2965159377316531], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 8.108108108108109, 0.2223869532987398], "isController": false}, {"data": ["401/Unauthorized", 22, 59.45945945945946, 1.630837657524092], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1349, 37, "401/Unauthorized", 22, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 14, 7, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 26, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
